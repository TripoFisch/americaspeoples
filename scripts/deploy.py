"""Deploy Americas Peoples static + API release to webserver CT 703 via manifest-diff delta."""

import argparse
import hashlib
import json
import os
import shlex
import sqlite3
import subprocess
import tarfile
import urllib.request
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parent.parent
REMOTE_SCRIPT = ROOT / "scripts/deploy_remote_ct703.py"
EXCLUDED_WEB_DUMPS = {
    "dataset.json",
    "evidence-appendix.json",
    "evidence-appendix.html",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_local_web_files(dist_dir: Path) -> dict[str, Path]:
    files: dict[str, Path] = {}
    for cur, dirs, names in os.walk(dist_dir):
        cur_p = Path(cur)
        if cur_p == dist_dir and "tripofisch-site" in dirs:
            dirs.remove("tripofisch-site")
        rel_dir = cur_p.relative_to(dist_dir)
        for name in sorted(names):
            rel = f"{rel_dir.as_posix()}/{name}" if str(rel_dir) != "." else name
            if rel in EXCLUDED_WEB_DUMPS:
                continue
            files[f"americaspeoples-app/{rel}"] = cur_p / name

    spread_dir = dist_dir / "tripofisch-site/spread-of-peoples"
    for cur, _, names in os.walk(spread_dir):
        cur_p = Path(cur)
        rel_dir = cur_p.relative_to(spread_dir)
        for name in sorted(names):
            rel = f"{rel_dir.as_posix()}/{name}" if str(rel_dir) != "." else name
            files[f"spread-of-peoples/{rel}"] = cur_p / name
    return files


def collect_release_downloads(root: Path) -> list[Path]:
    release = root / "release"
    manifest = release / "artifacts.json"
    checksums = release / "SHA256SUMS.txt"
    entries = json.loads(manifest.read_text(encoding="utf-8"))["artifacts"]
    paths = []
    for entry in entries:
        name = entry["filename"]
        if not name or "/" in name or "\\" in name or name in {".", ".."}:
            raise ValueError(f"Invalid download filename: {name}")
        asset = release / name
        if not asset.is_file():
            raise FileNotFoundError(f"Missing release download: {name}")
        paths.append(asset)
    return [*paths, manifest, checksums]


def add_tar_file(tar: tarfile.TarFile, src: Path, arcname: str) -> None:
    ti = tar.gettarinfo(str(src), arcname=arcname)
    ti.uid = 0
    ti.gid = 0
    ti.uname = "root"
    ti.gname = "root"
    ti.mode = 0o644
    with src.open("rb") as f:
        tar.addfile(ti, f)


def add_tar_bytes(tar: tarfile.TarFile, data: bytes, arcname: str) -> None:
    import io

    ti = tarfile.TarInfo(name=arcname)
    ti.size = len(data)
    ti.mode = 0o644
    ti.uid = 0
    ti.gid = 0
    tar.addfile(ti, io.BytesIO(data))


def run(cmd: list[str], capture: bool = False) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, text=True, capture_output=capture)


def read_remote_manifest(host: str, ctid: int) -> dict:
    """Inspect the running release without writing a helper to the host or CT."""
    helper = REMOTE_SCRIPT.read_text(encoding="utf-8")
    command = shlex.join(["pct", "exec", str(ctid), "--", "python3", "-c", helper, "--manifest"])
    return json.loads(run(["ssh", host, command], capture=True).stdout)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="webserver", help="Proxmox SSH host")
    parser.add_argument("--ctid", type=int, default=703, help="Container ID on host")
    parser.add_argument("--dry-run", action="store_true", help="Compare manifests without creating or uploading a release archive")
    parser.add_argument(
        "--prune",
        action="store_true",
        help="Verify public HTTPS health after deploy, then apply rolling release retention on CT 703",
    )
    parser.add_argument(
        "--public-health-url",
        default="https://americaspeoples.11mosswood.us/api/health",
        help="Public HTTPS health endpoint verified before --prune runs retention",
    )
    args = parser.parse_args()

    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    version = pkg["version"]

    dist_dir = ROOT / "dist"
    index_html = (dist_dir / "index.html").read_text(encoding="utf-8")
    assert f"app.js?v={version}" in index_html, f"dist/index.html missing app.js?v={version}"
    assert f"app.css?v={version}" in index_html, f"dist/index.html missing app.css?v={version}"

    db_path = ROOT / "release/atlas.sqlite3"
    assert db_path.is_file(), "Missing release/atlas.sqlite3; run npm run build first."
    with closing(sqlite3.connect(db_path.as_uri() + "?mode=ro", uri=True)) as db:
        assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "SQLite integrity check failed"
        record_count = db.execute("SELECT COUNT(*) FROM records").fetchone()[0]
        meta_json = json.loads(db.execute("SELECT value FROM metadata WHERE key='manifest'").fetchone()[0])
        assert meta_json["version"] == version, f"SQLite version {meta_json['version']} != {version}"

    downloads = collect_release_downloads(ROOT)

    remote = read_remote_manifest(args.host, args.ctid)
    prev_version = remote["health"]["version"]
    if prev_version == version and not args.dry_run:
        raise RuntimeError(f"Remote is already at version {version}; bump package.json before deploying.")

    # 2. Compute file delta against current CT 703 release
    local_web = collect_local_web_files(dist_dir)
    remote_files: dict[str, str] = remote["files"]

    changed_web: list[tuple[str, Path]] = []
    unchanged_count = 0
    for rel, path in sorted(local_web.items()):
        lsha = sha256_file(path)
        if remote_files.get(rel) == lsha:
            unchanged_count += 1
        else:
            changed_web.append((rel, path))

    # Do not delete preserved Tripofisch compatibility pages like spread-of-peoples/americas/about.html
    preserved_remote = {"spread-of-peoples/americas/about.html"}
    delete_web = sorted(rel for rel in remote_files if rel not in local_web and rel not in preserved_remote)

    db_sha = sha256_file(db_path)
    api_db_changed = remote.get("dbSha256") != db_sha

    rel_id = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + f"-americas-v{version}"
    plan_summary = {
        "id": rel_id,
        "fromVersion": prev_version,
        "toVersion": version,
        "uploadedWebFiles": len(changed_web),
        "hardlinkedWebFiles": unchanged_count,
        "deletedWebPaths": len(delete_web),
        "apiDbChanged": api_db_changed,
    }
    if args.dry_run:
        print(json.dumps(plan_summary, indent=2))
        return

    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    meta = {
        "id": rel_id,
        "commit": commit,
        "version": version,
        "previousVersion": prev_version,
        "records": record_count,
        "rollbackApi": remote["currentApi"],
        "rollbackStatic": remote["currentStatic"],
        "apiDbChanged": api_db_changed,
        "webDeletePaths": delete_web,
        "expectedSha256": {
            "atlas.sqlite3": db_sha,
            "app.js": sha256_file(dist_dir / "app.js"),
            "app.css": sha256_file(dist_dir / "app.css"),
            "index.html": sha256_file(dist_dir / "index.html"),
            "sites/guide.css": sha256_file(dist_dir / "sites/guide.css"),
        },
    }

    # Unique staging names keep two upload attempts from deleting one another's
    # files. The installer still serializes activation against the live release.
    staging_id = uuid4().hex
    delta_tar = ROOT / "release" / f"americas-{staging_id}-delta.tar.gz"
    remote_tar = f"/var/tmp/{delta_tar.name}"
    remote_helper = f"/var/tmp/americas-{staging_id}-deploy.py"
    remote_staging_started = False
    try:
        with tarfile.open(delta_tar, "w:gz") as tar:
            add_tar_bytes(tar, (json.dumps(meta, indent=2) + "\n").encode("utf-8"), "meta.json")
            for name in ("app.py", "database.py", "release_retention.py"):
                add_tar_file(tar, ROOT / "server" / name, f"api/server/{name}")
            if api_db_changed:
                add_tar_file(tar, db_path, "api/data/atlas.sqlite3")
            for rel, path in changed_web:
                add_tar_file(tar, path, f"web/{rel}")
            for asset in downloads:
                add_tar_file(tar, asset, f"web/downloads-v{version}/{asset.name}")

        print(json.dumps({**plan_summary, "deltaTarBytes": delta_tar.stat().st_size}, indent=2))
        remote_staging_started = True
        run(["scp", str(REMOTE_SCRIPT), f"{args.host}:{remote_helper}"])
        run(["ssh", args.host, f"pct push {args.ctid} {remote_helper} {remote_helper}"])
        run(["scp", str(delta_tar), f"{args.host}:{remote_tar}"])
        run(["ssh", args.host, f"pct push {args.ctid} {remote_tar} {remote_tar}"])
        apply_proc = run(
            ["ssh", args.host, f"pct exec {args.ctid} -- python3 {remote_helper} --apply {remote_tar}"],
            capture=True,
        )
        print(apply_proc.stdout)
        apply_result = json.loads(apply_proc.stdout)
        receipt_path = apply_result.get("receiptPath")
        if receipt_path:
            if args.prune:
                req = urllib.request.Request(
                    args.public_health_url,
                    headers={
                        "User-Agent": "AmericasPeoples-Deploy/1.0",
                        "Accept": "application/json",
                    },
                )
                with urllib.request.urlopen(req, timeout=20) as resp:
                    if resp.status != 200:
                        raise RuntimeError(f"Public health check returned HTTP {resp.status}")
                    pub_health = json.loads(resp.read().decode("utf-8"))
                if pub_health.get("status") != "ok" or pub_health.get("version") != version:
                    raise RuntimeError(
                        f"Public health mismatch before retention: expected v{version}, got {pub_health}"
                    )
                prune_cmd = shlex.join(
                    [
                        "pct",
                        "exec",
                        str(args.ctid),
                        "--",
                        "python3",
                        "/srv/americaspeoples/current/server/release_retention.py",
                        "--receipt",
                        receipt_path,
                        "--apply",
                    ]
                )
                prune_proc = run(["ssh", args.host, prune_cmd], capture=True)
                prune_data = json.loads(prune_proc.stdout)
                print(
                    json.dumps(
                        {
                            "retention": {
                                "applied": prune_data.get("applied"),
                                "prunedTargets": len(prune_data.get("targets", [])),
                                "keptCurrent": prune_data.get("keptCurrent"),
                                "keptPrevious": prune_data.get("keptPrevious"),
                                "freeGB": round(prune_data.get("freeBytes", 0) / 1073741824, 2),
                            }
                        },
                        indent=2,
                    )
                )
            else:
                print(
                    f"Retention not applied (pass --prune to run automatically after public health verification).\n"
                    f"To prune old releases manually:\n"
                    f'  ssh {args.host} "pct exec {args.ctid} -- python3 /srv/americaspeoples/current/server/release_retention.py --receipt {receipt_path} --apply"'
                )
    finally:
        delta_tar.unlink(missing_ok=True)
        if remote_staging_started:
            subprocess.run(
                ["ssh", args.host, f"rm -f {remote_tar} {remote_helper}; pct exec {args.ctid} -- rm -f {remote_tar} {remote_helper}"],
                check=False,
            )


if __name__ == "__main__":
    main()

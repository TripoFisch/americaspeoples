import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { readWorldGuides } from "../scripts/world-guide-data";
import { copyWorldGuideMedia } from "../scripts/world-guide-media";

const ROOT = path.resolve(import.meta.dirname, "..");

test("every world deep dive guide has a verified open-licensed visual", async () => {
  const guides = await readWorldGuides();
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "world-guide-media.json"), "utf8"),
  ) as {
    schemaVersion: number;
    assets: {
      id: string;
      guideIds: string[];
      file: string;
      sha256: string;
      width: number;
      height: number;
      credit: string;
      license: string;
      licenseUrl: string;
      sourceUrl: string;
      imageUrl: string;
    }[];
  };

  assert.equal(manifest.schemaVersion, 1);
  const covered = new Set<string>();
  for (const asset of manifest.assets) {
    assert.ok(asset.credit.trim().length > 0, `${asset.id} needs credit`);
    assert.ok(asset.licenseUrl.startsWith("https://"), `${asset.id} https licenseUrl`);
    assert.ok(asset.sourceUrl.startsWith("https://"), `${asset.id} https sourceUrl`);
    assert.ok(asset.imageUrl.startsWith("https://"), `${asset.id} https imageUrl`);
    const authoredSource = `https://github.com/TripoFisch/americaspeoples/blob/main/data/world-guide-media/${asset.file}`;
    const projectIllustration = asset.sourceUrl === authoredSource &&
      asset.license === "CC BY-NC-SA 4.0" &&
      asset.licenseUrl === "https://creativecommons.org/licenses/by-nc-sa/4.0/";
    if (!projectIllustration) {
      assert.doesNotMatch(asset.license, /\b(NC|ND|fair use|copyright)\b/i, `${asset.id} open license only`);
    }
    const filePath = path.join(ROOT, "data", "world-guide-media", asset.file);
    assert.ok(fs.existsSync(filePath), `Missing asset file ${asset.file}`);
    const actualSha = createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
    assert.equal(actualSha, asset.sha256, `SHA mismatch for ${asset.file}`);
    // Original project illustrations supplement open-licensed artifacts and photographs.
    if (!projectIllustration) {
      for (const gid of asset.guideIds) covered.add(gid);
    }
  }

  if (!covered.has("world-masol")) {
    const masol = guides.find(guide => guide.id === "world-masol");
    assert.ok(masol?.referenceMaps?.some(reference => /photographs of the marked tibia/i.test(reference.title)));
    const terrainDirectory = path.join(ROOT, "data", "guide-terrain");
    const terrain = JSON.parse(fs.readFileSync(path.join(terrainDirectory, "sources.json"), "utf8")) as {
      maps: {id: string; file: string; sha256: string}[];
    };
    const map = terrain.maps.find(entry => entry.id === "world-masol");
    assert.ok(map, "Masol needs a sourced relief map when photographs are linked only");
    assert.equal(createHash("sha256").update(fs.readFileSync(path.join(terrainDirectory, map.file))).digest("hex"), map.sha256);
    covered.add("world-masol");
  }
  const missing = guides.filter((g) => !covered.has(g.id)).map((g) => g.id);
  assert.deepEqual(missing, [], `World guides without verified visuals: ${missing.join(", ")}`);
  const copied = await copyWorldGuideMedia(ROOT);
  assert.equal(copied.length, manifest.assets.length);
});

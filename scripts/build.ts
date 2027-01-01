import { build } from "esbuild";
import { dataset as published } from "../src/published-data";
import {
  readFile,
  writeFile,
  mkdir,
  copyFile,
  rm,
  lstat,
  readdir,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync, type Zippable } from "fflate";
import { execFileSync } from 'node:child_process';
import { validateDataset } from "../src/validation";
import { marked } from "marked";
import { createAppendix, renderAppendix } from "./appendix";
import { buildSiteGuides } from "./site-guide-build";
import {syncWorldGuideIndex} from './world-guide-data';
import {buildEuropeCatalogue} from './europe-build';
import {buildWorldCatalogue} from './world-build';
import type { WorldSummary } from "../src/world-model";
import { SPECIES_META } from "./human-family-tree";
import {
  APP_ORIGIN,
  SPREAD_HUB_URL,
  buildAppIndexJsonLd,
  buildArticleJsonLd,
  injectStaticDocSeo,
  renderAppLlmsTxt,
  renderRobotsTxt,
  renderSeoHead,
  renderSitemapXml,
  renderSpreadHubLlmsTxt,
  safeJsonLd,
  truncateDescription,
} from "./seo";
await syncWorldGuideIndex();
const { version } = JSON.parse(await readFile("package.json", "utf8"));
const research = JSON.parse(
  await readFile("data/research-proposals.json", "utf8"),
);
// Keep the appendix in sync with the map as collections are added. The research
// proposals retain their own attribution category without being included twice.
const proposalIds=new Set(research.proposals.map((p:{record:{id:string}})=>p.record.id));
const appendix = createAppendix({...published,records:published.records.filter(r=>!proposalIds.has(r.id))}, research, version);
const errors = validateDataset(published);
if (errors.length) throw new Error(errors.join("\n"));
const includeSelfhost =
  process.argv.includes("--selfhost") || process.env.PACKAGE_SELFHOST === "1";
// Delete only this repository's generated directory, never a symlink or a caller-selected path.
const projectRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const distRoot = path.resolve("dist");
if (distRoot !== path.join(projectRoot, "dist"))
  throw new Error("Run the build from the repository root.");
const priorDist = await lstat(distRoot).catch(() => null);
if (priorDist?.isSymbolicLink())
  throw new Error("Refusing to replace a symlinked dist directory.");
console.log(`Preparing generated deploy directory: ${distRoot}`);
await rm(distRoot, { recursive: true, force: true });
await mkdir(distRoot, { recursive: true });
await mkdir("release", { recursive: true });
await build({
  entryPoints: ["src/bootstrap.ts"],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome110", "firefox115", "safari16"],
  outfile: "dist/app.js",
  minify: true,
  legalComments: "eof",
  loader: { ".geojson": "json" },
});
await writeFile(
  "dist/index.html",
  (await readFile("index.html", "utf8"))
    .replace('src="app.js"', `src="app.js?v=${version}"`)
    .replace('href="app.css"', `href="app.css?v=${version}"`),
);
const names = ["index.html", "app.js", "app.css"];
names.push(...await buildEuropeCatalogue());
names.push(...await buildWorldCatalogue());
const worldSummary = JSON.parse(await readFile("dist/world-summary.json", "utf8")) as WorldSummary;
await writeFile(
  "dist/index.html",
  (await readFile("dist/index.html", "utf8")).replace(
    "<!--SEO_JSONLD-->",
    `<script type="application/ld+json">${safeJsonLd(buildAppIndexJsonLd(worldSummary))}</script>`,
  ),
);
await build({entryPoints:['src/world-site.ts'],bundle:true,format:'iife',platform:'browser',target:['chrome110','firefox115','safari16'],outfile:'dist/tripofisch-site/spread-of-peoples/world-site.js',minify:true,legalComments:'eof',loader:{'.geojson':'json'}});
names.push('tripofisch-site/spread-of-peoples/world-site.js','tripofisch-site/spread-of-peoples/world-site.css');
await mkdir("dist/terrain",{recursive:true});
for(const name of await readdir("data/terrain")){await copyFile("data/terrain/"+name,"dist/terrain/"+name);names.push("terrain/"+name);}
await mkdir("dist/guide-terrain",{recursive:true});
for(const name of await readdir("data/guide-terrain")){await copyFile("data/guide-terrain/"+name,"dist/guide-terrain/"+name);names.push("guide-terrain/"+name);}
async function includeDirectory(dir: string) {
  await mkdir(`dist/${dir}`, { recursive: true });
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (item.isDirectory()) await includeDirectory(`${dir}/${item.name}`);
    else if (item.isFile()) {
      // Historical raw-provider paths now contain notices. A legacy intake script
      // must not silently turn them back into redistributable research reports.
      if((dir==='docs/intake'&&item.name.endsWith('.txt'))||dir==='sites/reports'){
        const text=await readFile(`${dir}/${item.name}`,'utf8');
        // Standardized Electric Eel topbar shell adds ~7 KB around each 1.5 KB notice stub.
        if(text.length>12000||!(/retained privately|not included in this public distribution|redistribution permission/i.test(text)))throw Error(`Uncleared research report cannot be packaged: ${dir}/${item.name}`);
      }
      await copyFile(`${dir}/${item.name}`, `dist/${dir}/${item.name}`);
      names.push(`${dir}/${item.name}`);
    }
  }
}
await includeDirectory("docs/intake");
await includeDirectory('licenses');
await copyFile(
  "data/literature-intake-2026-10-28.json",
  "dist/literature-intake.json",
);
names.push("literature-intake.json");
await mkdir("dist/docs", { recursive: true });
for(const [from,to] of [
 ["data/historical-boundaries.json","historical-boundaries.json"],
 ["data/colonial-boundaries.json","colonial-boundaries.json"],
 ["data/national-boundaries.json","national-boundaries.json"],
 ["data/early-national-boundaries.json","early-national-boundaries.json"],
 ["data/early-national-boundary-sources.json","early-national-boundary-sources.json"],
 ["data/reservation-boundaries.json","reservation-boundaries.json"],
 ["data/reservation-boundary-sources.json","reservation-boundary-sources.json"],
 ["data/boundary-sources.json","boundary-sources.json"],
 ["data/expanded-boundary-sources.json","expanded-boundary-sources.json"],
 ["data/land-detailed.geojson","land-detailed.geojson"],
 ["data/rail-network.json","rail-network.json"],
 ["data/voyages.json","voyages.json"],
 ["data/atlas-voyage-links.json","atlas-voyage-links.json"],
 ["data/world-guide-context-sources.json","world-guide-context-sources.json"],
 ["docs/world-deep-dives.md","docs/world-deep-dives.md"],
 ["data/expedition-activity.json","expedition-activity.json"],
 ["data/voyage-coverage-inventory.json","voyage-coverage-inventory.json"],
 ["data/coverage-15-baseline.json","coverage-15-baseline.json"],
 ["data/coverage-15-source-decisions.json","coverage-15-source-decisions.json"],
 ["data/voyage-expansion-records.json","voyage-expansion-records.json"],
 ["docs/coverage-audit.html","docs/coverage-audit.html"],
 ["docs/hosted-architecture.md","docs/hosted-architecture.md"],
 ["data/coverage-audit.json","coverage-audit.json"],
 ["data/world-coverage-audit.json","world-coverage-audit.json"],
 ["data/trade-coverage-audit.json","trade-coverage-audit.json"],
 ["data/trade-pre1200-audit.json","trade-pre1200-audit.json"],
 ["data/trade-network-research-decisions.json","trade-network-research-decisions.json"],
 ["data/north-atlantic-research-decisions.json","north-atlantic-research-decisions.json"],
 ["data/maritime-guide-source-decisions.json","maritime-guide-source-decisions.json"],
 ["data/shipwreck-coverage-audit.json","shipwreck-coverage-audit.json"],
 ["data/shipwreck-catalog-details.json","shipwreck-catalog-details.json"],
 ["data/graveyard-catalog-audit.json","graveyard-catalog-audit.json"],

  ["data/eastern-brazil-coverage.json","eastern-brazil-coverage.json"],
  ["data/sparse-ten-coverage.json","sparse-ten-coverage.json"],
 ["data/topic-context-audit.json","topic-context-audit.json"],
 ["data/temporal-review-2026-10-29.json","temporal-review.json"],
 ["data/round8-synthesis.json","round8-synthesis.json"],
 ["docs/round8-synthesis.html","docs/round8-synthesis.html"],
  ["data/round9-synthesis.json","round9-synthesis.json"],
  ["docs/round9-synthesis.html","docs/round9-synthesis.html"],
  ["data/round9-bibliography.json","round9-bibliography.json"],
  ["data/round12-synthesis.json","round12-synthesis.json"],
  ["docs/round12-synthesis.html","docs/round12-synthesis.html"],
  ["data/round12-bibliography.json","round12-bibliography.json"],
  ["data/intake-queue-round12.json","intake-queue-round12.json"],
  ["data/round11-synthesis.json","round11-synthesis.json"],
  ["docs/round11-synthesis.html","docs/round11-synthesis.html"],
  ["data/round11-bibliography.json","round11-bibliography.json"],
  ["data/intake-queue-round11.json","intake-queue-round11.json"],
  ["data/round10-synthesis.json","round10-synthesis.json"],
  ["docs/round10-synthesis.html","docs/round10-synthesis.html"],
  ["data/round10-bibliography.json","round10-bibliography.json"],
  ["data/intake-queue-round10.json","intake-queue-round10.json"],
  ["data/colonial-population-series.json","colonial-population-series.json"],
 ["data/colonial-ai-registry.json","colonial-ai-registry.json"],
 ["docs/colonial-ai-registry.html","docs/colonial-ai-registry.html"],
 ["data/hazard-events.json","hazard-events.json"],
 ["data/paleoclimate-series.json","paleoclimate-series.json"],
 ["data/global-ice-sheets.json","global-ice-sheets.json"],
 ["data/physical-sources/fetch-manifest.json","physical-source-manifest.json"],
 ["data/physical-sources/paleoclimate-manifest.json","paleoclimate-manifest.json"],
]){
  if (to.startsWith("docs/") && to.endsWith(".html")) {
    const staticDocMeta: Record<string, { title: string; description: string }> = {
      "docs/coverage-audit.html": {
        title: "Atlas coverage audit — The Spread of Peoples",
        description: "Regional and temporal coverage audit of dated archaeological and historical records, highlighting collection gaps rather than absence of peoples.",
      },
      "docs/colonial-ai-registry.html": {
        title: "AI generated facts — colonial registry — The Spread of Peoples",
        description: "Segregated registry of 49 author-supplied colonial summary entries, with founding, charter, and sovereignty caveats explicitly documented.",
      },
      "docs/round8-synthesis.html": {
        title: "Round 8 synthesis and source decisions — The Spread of Peoples",
        description: "Editorial disposition report for Round 8 research leads: integrated, reconciled, and held-for-verification archaeological and historical entries.",
      },
      "docs/round9-synthesis.html": {
        title: "Round 9 research and source decisions — The Spread of Peoples",
        description: "Editorial disposition report for Round 9 research leads and source verification decisions.",
      },
      "docs/round10-synthesis.html": {
        title: "Round 10 research and source decisions — The Spread of Peoples",
        description: "Editorial disposition report for Round 10 research leads and source verification decisions.",
      },
      "docs/round11-synthesis.html": {
        title: "Round 11 research and source decisions — The Spread of Peoples",
        description: "Editorial disposition report for Round 11 research leads and source verification decisions.",
      },
      "docs/round12-synthesis.html": {
        title: "Round 12 source decisions — The Spread of Peoples",
        description: "Editorial disposition report for Round 12 research leads and source verification decisions.",
      },
    };
    const meta = staticDocMeta[to];
    if (meta) {
      const url = `${APP_ORIGIN}/${to}`;
      const raw = await readFile(from, "utf8");
      await writeFile(
        `dist/${to}`,
        injectStaticDocSeo(raw, {
          title: meta.title,
          description: meta.description,
          canonicalUrl: url,
          ogType: "article",
          jsonLd: buildArticleJsonLd({
            title: meta.title,
            description: meta.description,
            url,
            schemaType: "WebPage",
            breadcrumbs: [
              { name: "The Spread of Peoples", url: `${APP_ORIGIN}/` },
              { name: "Documentation", url: `${APP_ORIGIN}/docs/world-coverage-audit.html` },
              { name: meta.title, url },
            ],
          }),
        }),
      );
      names.push(to);
      continue;
    }
  }
  await copyFile(from,`dist/${to}`);
  names.push(to);
}
await mkdir("dist/docs/research/northern-europe", { recursive: true });
for (const name of [
  "README.md",
  "CHANGELOG.md",
  "LICENSE.md",
  "CONTRIBUTING.md",
  "docs/reuse-and-contributing.md",
  "docs/atlas-expansion.md",
  "docs/shared-history-update.md",
  "docs/cities-conflicts-topic-dives.md",
  "docs/pacific-topic-dives.md",
  "docs/community-topic-dives.md",
  "docs/land-sovereignty-dives.md",
  "docs/remaining-topic-dives.md",
  "docs/australasia-archaeology.md",
  "docs/world-coverage-audit.md",
  "docs/three-regional-gaps.md",
  "docs/eastern-brazil.md",
  "docs/sparse-ten-histories.md",
  "docs/coverage-15-review.md",
  "docs/voyage-coverage-review.md",
  "docs/trade-coverage-audit.md",
  "docs/regional-gap-evidence.md",
  "docs/interior-frontiers.md",
  "docs/early-continuity.md",
  "docs/coming-soon-campaign.md",
  "docs/multi-atlas-plan.md",
  "docs/northern-europe-next-pass.md",
  "docs/research/northern-europe/arctic-review.md",
  "docs/research/northern-europe/warfare-and-picts.md",
  "docs/research/northern-europe/cold-preserved-people.md",
  "docs/maritime-trade-expansion.md",
  "docs/six-guide-expansions.md",
  "docs/island-networks.md",
  "docs/canada-aleutians.md",
  "docs/shield-aleutian-local-histories.md",
  "docs/island-history-evidence.md",
  "docs/map-marker-audit.md",
  "docs/guide-reuse.md",
  "docs/cities-conflicts-coverage.md",
  "docs/early-national-boundary-source-decisions.md",
  "docs/reservation-source-decisions.md",
  "docs/pacific-violence-source-decisions.md",
  "docs/voyage-transport-source-decisions.md",
  "docs/atlantic-source-decisions.md",
  "docs/settlement-mission-source-decisions.md",
  "docs/history-source-corrections.md",
  "THIRD_PARTY.md",
  "docs/data-format.md",
  "docs/history-update.md",
  "docs/ui-redesign.md",
  "docs/evidence-policy.md",
  "docs/verification.md",
  "docs/release-verification-history.md",
  "docs/developer-guide.md",
  "docs/code-audit-2026-10-29.md",
  "docs/roadmap.md",
  "DEPLOYMENT.md",
  "docs/landing-page-content.md",
]) {
  await copyFile(name, `dist/${name}`);
  names.push(name);
}
const docEntries: { slug: string; title: string }[] = [
  { slug: "coverage-audit", title: "Atlas coverage audit" },
  { slug: "colonial-ai-registry", title: "AI generated facts — colonial registry" },
  { slug: "round8-synthesis", title: "Round 8 synthesis and source decisions" },
  { slug: "round9-synthesis", title: "Round 9 research and source decisions" },
  { slug: "round10-synthesis", title: "Round 10 research and source decisions" },
  { slug: "round11-synthesis", title: "Round 11 research and source decisions" },
  { slug: "round12-synthesis", title: "Round 12 source decisions" },
];
for (const document of ["northern-europe-next-pass", "multi-atlas-plan", "maritime-trade-expansion", "coverage-15-review", "voyage-coverage-review", "sparse-ten-histories", "eastern-brazil", "trade-coverage-audit", "three-regional-gaps", "shield-aleutian-local-histories", "canada-aleutians", "island-networks", "island-history-evidence", "map-marker-audit", "guide-reuse", "history-update", "ui-redesign", "reuse-and-contributing", "atlas-expansion", "cities-conflicts-topic-dives", "cities-conflicts-coverage", "pacific-topic-dives", "community-topic-dives", "land-sovereignty-dives", "remaining-topic-dives", "australasia-archaeology", "world-coverage-audit", "regional-gap-evidence", "interior-frontiers", "early-continuity", "coming-soon-campaign", "six-guide-expansions"]) {
const rawMd = await readFile(`docs/${document}.md`, "utf8");
const guide = await marked.parse(rawMd);
const docTitle = document === "northern-europe-next-pass" ? "Northern Europe: coverage and next research" : document === "multi-atlas-plan" ? "Four atlases, one application" : document === "maritime-trade-expansion" ? "Voyages, trade and maritime history" : document === "coverage-15-review" ? "Fifteen regional gaps and connected histories" : document === "voyage-coverage-review" ? "American and polar expedition coverage" : document === "sparse-ten-histories" ? "Ten sparse areas: connected local histories" : document === "eastern-brazil" ? "Eastern Brazil, 501–1500 CE" : document === "three-regional-gaps" ? "Three regional histories and coverage" : document === "trade-coverage-audit" ? "Trade and exchange, 0–1200 CE" : document === "shield-aleutian-local-histories" ? "Inland Shield and Aleutian village histories" : document === "canada-aleutians" ? "Canada, Aleutians and illustrated histories" : document === "island-networks" ? "Island networks and illustrated guides" : document === "island-history-evidence" ? "Falklands and Galápagos evidence" : document === "map-marker-audit" ? "Map marker audit" : document === "guide-reuse" ? "Guide writing and reuse" : document === "six-guide-expansions" ? "Archaeological places and connected regional histories" : document === "coming-soon-campaign" ? "Dedicated deep-dive studies" : document === "early-continuity" ? "Early Americas and Pacific continuity" : document === "interior-frontiers" ? "Amazon, Chaco and Guianas evidence" : document === "regional-gap-evidence" ? "Regional evidence and source decisions" : document === "remaining-topic-dives" ? "Trade, missions and material histories" : document === "australasia-archaeology" ? "Australia and Aotearoa archaeology" : document === "world-coverage-audit" ? "Where the map has gaps" : document === "land-sovereignty-dives" ? "Land and sovereignty topic movies" : document === "community-topic-dives" ? "Community history topic movies" : document === "pacific-topic-dives" ? "Pacific topic movies and connected history" : document === "cities-conflicts-topic-dives" ? "Cities, encounters and topic dives" : document === "cities-conflicts-coverage" ? "Coverage and source decisions" : document === "history-update" ? "History layers" : document === "ui-redesign" ? "Watch and Explore" : document === "reuse-and-contributing" ? "Free education and reuse" : document === "atlas-expansion" ? "An expanding atlas" : "Americas Peoples";
const firstPara = rawMd
  .split(/\r?\n\s*\r?\n/)
  .map((block) => block.trim())
  .find((block) => block && !block.startsWith("#") && !block.startsWith("|") && !block.startsWith("```") && !block.startsWith("- ") && !block.startsWith("* ")) ?? docTitle;
const docDesc = truncateDescription(firstPara, 160);
const docUrl = `${APP_ORIGIN}/docs/${document}.html`;
const docSeo = renderSeoHead({
  title: `${docTitle} · The Spread of Peoples`,
  description: docDesc,
  canonicalUrl: docUrl,
  ogType: "article",
  jsonLd: buildArticleJsonLd({
    title: docTitle,
    description: docDesc,
    url: docUrl,
    breadcrumbs: [
      { name: "The Spread of Peoples", url: `${APP_ORIGIN}/` },
      { name: "Documentation", url: `${APP_ORIGIN}/docs/world-coverage-audit.html` },
      { name: docTitle, url: docUrl },
    ],
  }),
});
docEntries.push({ slug: document, title: docTitle });
const docAnalytics = `<script defer src="/u/script.js" data-website-id="1d33ce1e-1cb0-4299-8b30-9bbe3fc50a47" data-host-url="/u" data-domains="americaspeoples.11mosswood.us" data-do-not-track="true" data-performance="true"></script><script defer src="../sites/guide-analytics.js"></script>`;
await writeFile(
  `dist/docs/${document}.html`,
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'"><title>Americas Peoples — ${docTitle}</title>${docSeo}${docAnalytics}<style>body{font:16px/1.65 system-ui,sans-serif;background:#E3E8EB;color:#10171A;max-width:1100px;margin:40px auto;padding:0 24px 60px}h1,h2,h3{line-height:1.25;margin-top:1.6em}h1{font-size:36px}a{color:#244D26}table{border-collapse:collapse;width:100%;font-size:14px;display:block;overflow:auto;background:#F2F6F8}td,th{border:1px solid #B4BEC4;padding:10px;text-align:left;min-width:140px}th{background:#CFD6DA;color:#10171A}code{background:#F2F6F8;padding:2px 4px;border-radius:3px}pre{padding:16px;background:#F2F6F8;border:1px solid #B4BEC4;overflow:auto}pre code{padding:0}blockquote{border-left:3px solid #3B783D;margin-left:0;padding-left:20px}li{margin:6px 0}</style></head><body><a href="../index.html#proposals">← Back to Americas Peoples</a>${guide}</body></html>`,
);
names.push(`docs/${document}.html`);
}
for (const [name, content] of Object.entries({
  "dataset.json": JSON.stringify(published, null, 2),
  "research-proposals.json": JSON.stringify(research, null, 2),
  "evidence-appendix.json": JSON.stringify(appendix, null, 2),
  "evidence-appendix.html": renderAppendix(appendix),
})) {
  await writeFile(`dist/${name}`, content);
  names.push(name);
}
await buildSiteGuides();
const studies: Record<string, string[][]> = {
  index: [["lowry1170","23 interactive field studies"]],
  lowry: [["lowry1170","Lowry Pueblo"]],
  aztec: [["mexica","Tenochtitlan"]],
  "maya-centers": [["tikal820","Tikal"]],
  "maya-culture": [["tikal820","Tikal"]],
  "world-pyramids-memphis-thebes": [["gizaold","Giza and the Great Pyramid"]],
  "budj-bim": [["aquaculture","Budj Bim"]],
  gunditjmara: [["aquaculture","Budj Bim"]],
  "world-gobekli-catalhoyuk-anatolia": [["kingdom","Hattusa"],["empire","Lion Gate"],["shrine","Yazılıkaya"],["monastery","Cappadocia"]],
  "world-roman-cities": [["hadrian","Pantheon"],["salvi","Trevi Fountain"]],
  "world-knossos-mycenae-athens": [["imperial","Ancient Athens"],["atlas14","Acropolis"]],
  hovenweep: [["atlas0","Cajon Mesa"],["atlas2","Square Tower"],["atlas4","Castle scan"]],
  "hovenweep-castle": [["atlas4","Castle scan"]],
  "mesa-verde": [["atlas6","Chapin Mesa"],["atlas7","Cliff Palace"],["atlas8","Balcony House"]],
  tulum: [["atlas10","Tulum"],["atlas11","Precinct scan"]],
  "world-angkor-wat": [["atlas12","Angkor Wat"]],
  "machu-picchu": [["atlas13","Machu Picchu"]],
};
for (const [slug, entries] of Object.entries(studies)) {
  const page = `sites/${slug}.html`;
  const html = (await readFile(page, "utf8")).replace(/<p class="field-studies">.*?<\/p>/g, "");
  const links = entries.map(([key,title]) => `<a href="field-studies/index.html#${key}">${title} ↗</a>`).join(" · ");
  if (!html.includes("</h1>")) throw Error(page);
  await writeFile(page, html.replace("</h1>", `</h1><p class="field-studies"><strong>Explore in 3D</strong> · ${links}</p>`));
}
const deepTime = {
  denisova: "Denisova Cave", laetoli: "Laetoli", hadar: "Hadar and Lucy",
  wonderwerk: "Wonderwerk Cave", dmanisi: "Dmanisi",
};
type DeepTimeSite = keyof typeof deepTime;
const allDeepTime = Object.keys(deepTime) as DeepTimeSite[];
const deepTimeGuides: Record<string, DeepTimeSite[]> = {
  index: allDeepTime,
  "world-human-family": allDeepTime,
  "world-neanderthal-fossils": ["denisova"],
  "world-archaic-interbreeding-introgression": ["denisova"],
  "world-laetoli": ["laetoli"],
  "world-lucy": ["hadar"],
  "world-early-technology": ["wonderwerk"],
  "world-earliest-activity": ["dmanisi"],
  "world-pre-1ma-world": ["laetoli","hadar","wonderwerk","dmanisi"],
};
for (const [slug, keys] of Object.entries(deepTimeGuides)) {
  const page = `sites/${slug}.html`;
  const html = (await readFile(page, "utf8")).replace(/<p class="deep-time">.*?<\/p>/g, "");
  if (!html.includes("</h1>")) throw Error(page);
  const links = keys.map(key => `<a href="deep-time/index.html#${key}">${deepTime[key]} ↗</a>`).join(" · ");
  await writeFile(page, html.replace("</h1>", `</h1><p class="deep-time"><strong>Deep time in 3D</strong> · ${links}</p>`));
}
const landmarks = {
   "white-sands": "White Sands", olduvai: "Olduvai Gorge", gobekli: "Göbekli Tepe", catalhoyuk: "Çatalhöyük", pompeii: "Pompeii",
};
type LandmarkSite = keyof typeof landmarks;
const allLandmark = Object.keys(landmarks) as LandmarkSite[];
const landmarksGuides: Record<string, LandmarkSite[]> = {
  index: allLandmark,
  "world-human-family": ["white-sands","olduvai"],
  "world-hadar-oldowan": ["olduvai"],
  "world-gobekli-catalhoyuk-anatolia": ["gobekli","catalhoyuk"],
  "world-pompeii-rome-ostia": ["pompeii"],
};
for (const [slug, keys] of Object.entries(landmarksGuides)) {
  const page = `sites/${slug}.html`;
  const html = (await readFile(page, "utf8")).replace(/<p class="landmarks">.*?<\/p>/g, "");
  if (!html.includes("</h1>")) throw Error(page);
  const links = keys.map(key => `<a href="landmarks/index.html#${key}">${landmarks[key]} ↗</a>`).join(" · ");
  await writeFile(page, html.replace("</h1>", `</h1><p class="landmarks"><strong>Landscapes in 3D</strong> · ${links}</p>`));
}
const fourCornersStudies: Record<string,string> = {
  index:"", "four-corners":"", "cortez-area":"sand-canyon", "chaco":"chaco", "chaco-culture":"chaco",
  salmon:"salmon", aztec:"aztec-west", lowry:"lowry", "sand-canyon":"sand-canyon", "castle-rock":"castle-rock",
  "canyons-of-the-ancients":"painted-hand", hovenweep:"square", "hovenweep-castle":"square",
  "mesa-verde":"chapin", "canyon-de-chelly":"white-house",
};
for (const [slug, stop] of Object.entries(fourCornersStudies)) {
  const page = `sites/${slug}.html`;
  const html = (await readFile(page, "utf8")).replace(/<p class="four-corners-3d">.*?<\/p>/g, "")
    .replace(/<a class="four-corners-3d".*?<\/a>/g, "");
  const url = "four-corners-3d/index.html" + (stop ? "#" + stop : "");
  if (!html.includes("</h1>")) throw Error(page);
  const heading = /(<h2 id="place-map-heading">[^<]+)<\/h2>/;
  await writeFile(page, heading.test(html)
    ? html.replace(heading, `$1<a class="four-corners-3d" style="margin-inline-start:1em;font:600 15px system-ui" href="${url}">Four Corners in 3D ↗</a></h2>`)
    : html.replace("</h1>", `</h1><p class="four-corners-3d"><a href="${url}">Four Corners in 3D · Explore five regions through time ↗</a></p>`));
}
await includeDirectory("sites");

// Generate robots.txt, sitemap.xml, and llms.txt for both americaspeoples.11mosswood.us
// and the tripofisch.com/spread-of-peoples/ hub.
const { guides: siteGuideMeta } = JSON.parse(await readFile("data/site-guides.json", "utf8")) as {
  guides: { id: string; title: string; region: string; description: string; kind?: string; href: string }[];
};
const { guides: worldGuideMeta } = JSON.parse(await readFile("data/world-guide-index.json", "utf8")) as {
  guides: { id: string; title: string; description: string; atlasIds: string[] }[];
};
await writeFile("dist/robots.txt", renderRobotsTxt());
names.push("robots.txt");

async function collectSitemapPaths(dir: string, relBase = ""): Promise<string[]> {
  const found: string[] = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const rel = relBase ? `${relBase}/${item.name}` : item.name;
    if (item.isDirectory()) {
      if (rel === "tripofisch-site" || rel === "sites/reports" || rel === "docs/intake") continue;
      found.push(...await collectSitemapPaths(path.join(dir, item.name), rel));
    } else if (item.isFile() && item.name.endsWith(".html")) {
      if (rel === "evidence-appendix.html") continue;
      found.push(rel);
    }
  }
  return found;
}
const appSitemapEntries = (await collectSitemapPaths("dist")).map((rel) => {
  if (rel === "index.html") return { loc: `${APP_ORIGIN}/`, changefreq: "weekly", priority: "1.0" };
  if (rel === "sites/index.html" || rel === "sites/sources-attributions.html" || rel === "sites/world-human-family.html") {
    return { loc: `${APP_ORIGIN}/${rel}`, changefreq: "weekly", priority: "0.9" };
  }
  if (rel.startsWith("sites/species/")) return { loc: `${APP_ORIGIN}/${rel}`, changefreq: "monthly", priority: "0.7" };
  if (rel.startsWith("sites/")) return { loc: `${APP_ORIGIN}/${rel}`, changefreq: "monthly", priority: "0.8" };
  return { loc: `${APP_ORIGIN}/${rel}`, changefreq: "monthly", priority: "0.6" };
});
await writeFile("dist/sitemap.xml", renderSitemapXml(appSitemapEntries));
names.push("sitemap.xml");

await writeFile(
  "dist/llms.txt",
  renderAppLlmsTxt({
    summary: worldSummary,
    siteGuides: siteGuideMeta,
    worldGuides: worldGuideMeta,
    species: SPECIES_META.map((s) => ({
      id: s.id,
      shortName: s.shortName,
      region: s.region,
      timeRangeLabel: s.timeRangeLabel,
    })),
    docs: docEntries,
  }),
);
names.push("llms.txt");
await copyFile("templates/favicon.ico", "dist/favicon.ico");
names.push("favicon.ico");

await writeFile(
  "dist/tripofisch-site/spread-of-peoples/sitemap.xml",
  renderSitemapXml([
    { loc: SPREAD_HUB_URL, changefreq: "weekly", priority: "0.9" },
    { loc: `${SPREAD_HUB_URL}methodology/`, changefreq: "monthly", priority: "0.7" },
    { loc: `${SPREAD_HUB_URL}downloads/`, changefreq: "monthly", priority: "0.7" },
    { loc: `${SPREAD_HUB_URL}americas/about.html`, changefreq: "monthly", priority: "0.6" },
  ]),
);
await writeFile(
  "dist/tripofisch-site/spread-of-peoples/llms.txt",
  renderSpreadHubLlmsTxt(worldSummary),
);
names.push(
  "tripofisch-site/spread-of-peoples/sitemap.xml",
  "tripofisch-site/spread-of-peoples/llms.txt",
);
execFileSync(process.env.PYTHON_PATH || 'python', ['server/database.py','--dataset','dist/dataset.json','--hazards','data/hazard-events.json','--ice','data/ice-snapshots.json','--target','release/atlas.sqlite3'],{stdio:'inherit'});
const releaseName = `americas-peoples-v${version}-selfhost.zip`;
const artifactFiles: { path: string; repositoryPath: string }[] = [];
if (includeSelfhost) {
  const files: Zippable = {};
  for (const name of names) {
    const bytes = await readFile("dist/" + name);
    const compressedImage = /\.(?:webp|jpe?g|png)$/i.test(name);
    files[`americas-peoples/web/${name}`] = compressedImage ? [bytes, { level: 0 }] : bytes;
  }
  for(const name of ['server/app.py','server/database.py','server/release_retention.py'])files['americas-peoples/'+name]=new Uint8Array(await readFile(name));
  files['americas-peoples/data/atlas.sqlite3']=new Uint8Array(await readFile('release/atlas.sqlite3'));
  files['americas-peoples/DEPLOYMENT.md']=new Uint8Array(await readFile('DEPLOYMENT.md'));
  const zip = zipSync(files, { level: 3 });
  await writeFile("release/americas-peoples-selfhost.zip", zip);
  await writeFile(`release/${releaseName}`, zip);
  artifactFiles.push({
    path: `release/${releaseName}`,
    repositoryPath: `downloads/${releaseName}`,
  });
}
const artifacts = await Promise.all(
  artifactFiles.map(async (item) => {
    const bytes = await readFile(item.path);
    return {
      filename: path.basename(item.path),
      repositoryPath: item.repositoryPath,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      url: `https://github.com/TripoFisch/americaspeoples/releases/download/v${version}/${path.basename(item.path)}`,
    };
  }),
);
await writeFile(
  "release/artifacts.json",
  JSON.stringify({ version, artifacts }, null, 2) + "\n",
);
await writeFile(
  "release/SHA256SUMS.txt",
  artifacts.map((a) => `${a.sha256}  ${a.filename}`).join("\n") + "\n",
);
console.log(
  `Built hybrid self-host release with ${published.records.length} evidence reviews.`,
);

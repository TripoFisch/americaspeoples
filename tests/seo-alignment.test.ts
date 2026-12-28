import test from "node:test";
import assert from "node:assert/strict";
import {
  APP_ORIGIN,
  SPREAD_HUB_URL,
  renderRobotsTxt,
  renderSeoHead,
  renderSitemapXml,
  truncateDescription,
} from "../scripts/seo";
import { renderWorldWebsite } from "../src/world-website";
import type { WorldSummary } from "../src/world-model";

test("robots.txt declares Content Signals, Allow /, Disallow /api/, and sitemap", () => {
  const txt = renderRobotsTxt();
  assert.match(txt, /User-agent:\s*\*/);
  assert.match(txt, /Content-Signal:\s*search=yes,\s*ai-input=yes,\s*ai-train=yes/);
  assert.match(txt, /^Allow:\s*\/$/m);
  assert.match(txt, /^Disallow:\s*\/api\/$/m);
  assert.match(txt, new RegExp(`^Sitemap:\\s*${APP_ORIGIN}/sitemap\\.xml$`, "m"));
});

test("sitemap XML deduplicates, sorts deterministically, and escapes entities", () => {
  const xml = renderSitemapXml([
    { loc: `${APP_ORIGIN}/sites/b.html`, changefreq: "monthly", priority: "0.8" },
    { loc: `${APP_ORIGIN}/sites/a&b.html` },
    { loc: `${APP_ORIGIN}/`, changefreq: "weekly", priority: "1.0" },
    { loc: `${APP_ORIGIN}/sites/b.html`, changefreq: "monthly", priority: "0.8" },
  ]);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, [
    `${APP_ORIGIN}/`,
    `${APP_ORIGIN}/sites/a&amp;b.html`,
    `${APP_ORIGIN}/sites/b.html`,
  ]);
});

test("renderSeoHead emits full metadata, safe JSON-LD, and compact noindex mode", () => {
  const full = renderSeoHead({
    title: "Test Page · The Spread of Peoples",
    description: truncateDescription("**Hello** [world](https://example.org) `code`"),
    canonicalUrl: `${APP_ORIGIN}/sites/test.html`,
    ogType: "article",
    jsonLd: { "@context": "https://schema.org", name: "</script><script>alert(1)" },
  });
  assert.match(full, /<meta name="description" content="Hello world code">/);
  assert.match(full, /<link rel="canonical" href="https:\/\/americaspeoples\.11mosswood\.us\/sites\/test\.html">/);
  assert.match(full, /<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">/);
  assert.match(full, /<meta property="og:title" content="Test Page · The Spread of Peoples">/);
  assert.match(full, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(full, /<link rel="alternate" type="text\/markdown" href="https:\/\/americaspeoples\.11mosswood\.us\/llms\.txt"/);
  assert.ok(!full.includes("</script><script>"), "JSON-LD escapes `<` so script tags cannot close early");
  const ldMatch = full.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
  assert.ok(ldMatch);
  assert.equal(JSON.parse(ldMatch[1]).name, "</script><script>alert(1)");

  const noindex = renderSeoHead({
    title: "Private report",
    description: "Source access notice.",
    canonicalUrl: `${APP_ORIGIN}/sites/reports/x.html`,
    robots: "noindex,follow",
    jsonLd: { should: "not-appear" },
  });
  assert.match(noindex, /<meta name="robots" content="noindex,follow">/);
  assert.ok(!noindex.includes("application/ld+json"));
  assert.ok(!noindex.includes("og:title"));
});

test("tripofisch spread-of-peoples pages include aligned SEO tags, llms.txt alternates, and valid JSON-LD", () => {
  const sampleSummary: WorldSummary = {
    version: "0.46.0",
    records: 8145,
    references: 7244,
    guides: 164,
    regions: [
      {
        id: "americas",
        title: "Americas",
        records: 3070,
        references: 2884,
        earliest: -20000,
        earliestLabel: "Earliest mapped evidence: 20,000 BCE · Sample",
        coverage: "Americas coverage",
        guides: 21,
      },
    ],
    method: "Test method",
    foundation: { evidence: 1, waves: 0, taxa: 1 },
    studies: [],
  };
  const pages = renderWorldWebsite(sampleSummary);
  for (const [key, expectedCanonical] of [
    ["index.html", SPREAD_HUB_URL],
    ["methodology/index.html", `${SPREAD_HUB_URL}methodology/`],
    ["downloads/index.html", `${SPREAD_HUB_URL}downloads/`],
    ["americas/about.html", `${SPREAD_HUB_URL}americas/about.html`],
  ] as const) {
    const html = pages.get(key);
    assert.ok(html, `missing ${key}`);
    assert.ok(html.includes(`<link rel="canonical" href="${expectedCanonical}">`), `${key} canonical`);
    assert.ok(html.includes('href="https://tripofisch.com/llms.txt"'), `${key} tripofisch llms.txt link`);
    assert.ok(html.includes(`property="og:url" content="${expectedCanonical}"`), `${key} og:url matches canonical`);
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'), `${key} twitter card`);
    if (key !== "americas/about.html") {
      assert.ok(html.includes('href="https://tripofisch.com/spread-of-peoples/llms.txt"'), `${key} hub llms.txt link`);
      assert.ok(html.includes("max-video-preview:-1"), `${key} robots max-video-preview`);
      const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
      assert.ok(ld, `${key} JSON-LD`);
      const parsed = JSON.parse(ld[1]);
      assert.equal(parsed["@context"], "https://schema.org");
      assert.ok(Array.isArray(parsed["@graph"]) && parsed["@graph"].length >= 3, `${key} @graph`);
    }
  }
});

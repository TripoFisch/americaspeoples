import assert from "node:assert/strict";
import { browserFixture } from "../scripts/browser-fixture.mjs";

const fixture = await browserFixture({ viewport: { width: 390, height: 844 } });
const { page, context, url } = fixture;
const failures = [];
async function check(name, run) {
  try { await run(); console.log("PASS " + name); }
  catch (error) { failures.push(new Error(name, { cause: error })); }
}

try {
  await check("mobile region picker precedes the globe", async () => {
    await page.goto(url + "tripofisch-site/spread-of-peoples/");
    const picker = page.getByRole("navigation", { name: "Choose a region" });
    await picker.waitFor({ timeout: 5000 });
    assert.equal(await picker.getByRole("link").count(), 5);
    assert.ok(await picker.evaluate(node => node.getBoundingClientRect().bottom < innerHeight));
    assert.ok(await picker.getByRole("link", { name: "Europe & Mediterranean" }).getAttribute("href"));
  });
  await check("contested qualifier is visible in the regional card and opening movie frame", async () => {
    await page.goto(url + "#world");
    await page.locator('.world-region-card[data-region="europe"] .world-region-date').waitFor();
    assert.match(await page.locator('.world-region-card[data-region="europe"] .world-region-date').textContent(), /contested hominin candidate/i);
    await page.goto(url + "#origins");
    await page.locator("#family-map-banner").waitFor();
    assert.match(await page.locator("#family-map-banner").textContent(), /contested hominin candidate/i);
  });
  await check("Explore starter opens a useful scoped date window and editable controls", async () => {
    await page.goto(url + "#explore");
    await page.getByRole("button", { name: "Map settings" }).click();
    await page.getByRole("combobox", { name: "Explore period" }).selectOption("current");
    const panel = page.getByRole("navigation", { name: "Explore starting points" });
    await panel.getByRole("link", { name: "Peopling the Americas" }).click({ timeout: 25000 });
    await page.waitForURL("**/#explore?**");
    await page.waitForFunction(() => document.querySelector("#explore-region")?.value === "americas");
    assert.equal(await page.locator("#explore-period").inputValue(), "all");
    await page.waitForFunction(() => (parseInt(document.querySelector("#explore-range-count")?.textContent?.replaceAll(",", "") || "0", 10)) > 0);
    assert.match(await page.locator("#explore-min-label").textContent(), /36\.9 thousand years BP/);
    assert.match(await page.locator("#explore-max-label").textContent(), /10,?000 BCE/);
    assert.ok(await page.getByRole("searchbox", { name: "Search places and evidence" }).isVisible());
    assert.ok(await page.getByRole("button", { name: "Adjust date range" }).isVisible());
    await page.goto(url + "#origins");
    await page.getByRole("combobox", { name: "Jump to period" }).selectOption({ label: "Later dispersals" });
    await page.getByRole("link", { name: "Explore this frame" }).click();
    await page.waitForURL("**/#explore?**");
    const params = new URLSearchParams(new URL(page.url()).hash.split("?")[1]);
    assert.equal(params.get("from"), "-70000");
    assert.equal(params.get("to"), "-70000");
    assert.ok(params.has("lon") && params.has("lat") && params.has("zoom"));
  });
  await check("regional movie search remains in Map settings", async () => {
    await page.goto(url + "#movie");
    await page.getByRole("button", { name: "Map settings" }).click();
    const search = page.getByRole("searchbox", { name: "Search places and evidence" });
    await search.fill("Chiquihuite");
    assert.equal(await search.inputValue(), "Chiquihuite");
    assert.ok(await search.isVisible());
  });
  await check("Tulum previews depict Tulum without loading the 3D model", async () => {
    await page.goto(url + "sites/maya-centers.html");
    const cards = page.locator(".site-3d-fallback img");
    assert.equal(await cards.count(), 2);
    const assets = await cards.evaluateAll(img => img.map(i => ({ alt: i.alt, src: i.getAttribute("src") })));
    assert.ok(assets.every(m => /Tulum/i.test(m.alt) && /tulum-/.test(m.src)));
    assert.notEqual(assets[0].src, assets[1].src);
    for (const asset of assets) {
      assert.equal((await context.request.get(new URL(asset.src, page.url()).href)).status(), 200);
    }
    assert.equal(fixture.requests.some(request => /tulum.*\.glb(?:$|\?)/.test(request.url)), false);
    assert.ok(await page.getByRole("button", { name: /Reconstructed/ }).isVisible());
  });
} finally { await fixture.close(); }
for (const error of failures) console.error(error);
if (failures.length) process.exitCode = 1;

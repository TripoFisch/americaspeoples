import assert from "node:assert/strict";
import { browserFixture } from "../scripts/browser-fixture.mjs";

for (const width of [1440, 390]) {
  const fixture = await browserFixture({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const { page } = fixture;
  try {
    await page.goto(fixture.url + "#world");
    await page.getByRole("link", { name: "Play the world movie", exact: true }).click();
    const controls = page.getByRole("group", { name: "World movie view" });
    const spread = controls.getByRole("button", { name: "Spread", exact: true });
    const evidence = controls.getByRole("button", { name: "Evidence", exact: true });
    await page.getByRole("combobox", { name: "Jump to period" }).selectOption({ label: "Later dispersals" });
    const year = page.locator("#family-year");
    const selectedYear = await year.textContent();
    await spread.press("Enter");
    assert.equal(await spread.getAttribute("aria-pressed"), "true");
    assert.equal(await year.textContent(), selectedYear, "A view change preserves the date");
    assert.equal(await page.locator("#family-map .family-point, #family-map .family-wave").count(), 0);
    assert.ok(await page.locator("#family-map .spread-patch").count(), "Dated patches are visible");
    assert.equal(await page.locator("#family-map .spread-land").getAttribute("clip-path"), "url(#family-land-clip)");
    await page.getByRole("combobox", { name: "Evidence type" }).selectOption("genetics");
    assert.equal(await year.textContent(), selectedYear, "Filtering preserves the date");
    await page.getByRole("combobox", { name: "Evidence type" }).selectOption("all");
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await page.waitForFunction(previous => document.querySelector("#family-year")?.textContent !== previous, selectedYear);
    await page.getByRole("button", { name: "Show evidence at this moment" }).click();
    assert.equal(await evidence.getAttribute("aria-pressed"), "true");
    assert.equal(await page.getByRole("button", { name: "Play", exact: true }).isVisible(), true);
    assert.ok(await page.locator("#family-map .family-point").count(), "Evidence locations are restored");
    assert.equal(await page.locator("#family-map .spread-patch").count(), 0);
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    assert.ok(fits, "The world player fits the viewport");
  } finally {
    await fixture.close();
  }
}
console.log("World Spread movie passed at desktop and phone widths.");

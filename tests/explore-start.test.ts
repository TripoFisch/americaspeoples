import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import type { DisplayRecord } from "../src/model";
import { readExploreFrame, recordInExploreRegion } from "../src/explore-start";

test("the Pacific starter includes Lapita routes stored as line geometry", () => {
  const { records } = JSON.parse(readFileSync("data/history-records.json", "utf8")) as { records: DisplayRecord[] };
  const voyage = records.find(record => record.id === "history-lapita-bismarcks-vanuatu");
  assert.ok(voyage);
  assert.equal(recordInExploreRegion(voyage, "pacific"), true);
  assert.equal(recordInExploreRegion(voyage, "europe"), false);
});

test("movie frame links accept valid coordinates and reject incomplete or invalid cameras", () => {
  assert.deepEqual(readExploreFrame(new URLSearchParams("lon=0&lat=12.3&zoom=2")), { center: [0, 12.3], zoom: 2 });
  assert.equal(readExploreFrame(new URLSearchParams("lon=&lat=0&zoom=2")), null);
  assert.equal(readExploreFrame(new URLSearchParams("lon=0&lat=130&zoom=2")), null);
});

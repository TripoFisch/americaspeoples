import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import type { WorldData } from "../src/world-model";

test("the Chiquihuite world map uses the canonical published cave locator", () => {
  const source = JSON.parse(readFileSync("data/evidence.json", "utf8"));
  const world = JSON.parse(readFileSync("data/world/americas-pacific-parity.json", "utf8")) as WorldData;
  const canonical = source.records.find((r: { id: string }) => r.id === "chiquihuite-sc-c-onset");
  const worldRecord = world.evidence.find(r => r.canonicalRecordId === canonical.id);
  assert.ok(worldRecord);
  assert.deepEqual(worldRecord.coordinates, [canonical.location.lon, canonical.location.lat]);
});

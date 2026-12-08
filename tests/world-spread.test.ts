import assert from "node:assert/strict";
import test from "node:test";
import type { WorldEvidence, WorldWave } from "../src/world-model";

const anchor: WorldEvidence = {
  id: "find", title: "Dated fossil", taxonIds: ["homo-sapiens"],
  regionIds: ["africa"], start: -70000, end: -60000, dateLabel: "",
  summary: "", limits: "", sourceIds: ["paper"], kind: "fossil",
  dateBasis: "", coordinates: [25, 0],
};
const crossing: WorldWave = {
  ...anchor, id: "crossing", kind: "dispersal", coordinates: [[160, 0], [-160, 0]],
};
const bounds: [number, number] = [-70000, -12000];

test("a spread patch appears at the dated find, grows, then becomes a faint trace", async () => {
  const { spreadFrame } = await import("../src/world-spread");
  assert.equal(spreadFrame([anchor], [], -70001, "all", "all", bounds).patches.length, 0);
  const first = spreadFrame([anchor], [], -70000, "all", "all", bounds).patches[0];
  const later = spreadFrame([anchor], [], -67000, "all", "all", bounds).patches[0];
  assert.equal(first.lineage, "homo-sapiens");
  assert.equal(first.phase, "dated");
  assert.ok(later.radius > first.radius);
  assert.equal(spreadFrame([anchor], [], -59000, "all", "all", bounds).patches[0].phase, "earlier");
});

test("unassigned makers get neutral patches and evidence types filter separately", async () => {
  const { spreadFrame } = await import("../src/world-spread");
  const tool = { ...anchor, id: "tool", kind: "archaeology" as const, taxonIds: ["hominins-unassigned"] };
  const blood = { ...anchor, id: "dna", kind: "genetics" as const, taxonIds: ["homo-sapiens", "neanderthals"] };
  const frame = spreadFrame([anchor, tool, blood], [], -68000, "all", "archaeology", bounds);
  assert.deepEqual(frame.patches.map(p => p.lineage), ["unassigned"]);
  assert.equal(spreadFrame([anchor, tool], [], -68000, "homo-sapiens", "archaeology", bounds).patches.length, 0);
  assert.deepEqual(spreadFrame([blood], [], -68000, "all", "genetics", bounds).patches.map(p => p.lineage), ["homo-sapiens", "neanderthals"]);
});

test("only sourced dispersal waves animate, using the short path across the dateline", async () => {
  const { spreadFrame } = await import("../src/world-spread");
  const waves = [crossing, { ...crossing, id: "trade", kind: "trade" as const }, { ...crossing, id: "unsourced", sourceIds: [] },
    { ...crossing, id: "composite", coordinates: [[160, 0], [140, 10], [-160, 0]] as [number, number][] }];
  assert.equal(spreadFrame([], waves, -70001, "all", "all", bounds).fronts.length, 0);
  const inTransit = spreadFrame([], waves, -65000, "all", "all", bounds).fronts;
  assert.equal(inTransit.length, 1);
  assert.ok(Math.abs(inTransit[0].coordinates[0]) > 175);
  assert.equal(inTransit[0].landfall, false);
  assert.deepEqual(spreadFrame([], waves, -60000, "all", "all", bounds).fronts[0].coordinates, [-160, 0]);
  assert.equal(spreadFrame([], waves, -60000, "all", "all", bounds).fronts[0].landfall, true);
  const justAfterArrival = spreadFrame([], waves, -59999, "all", "all", bounds).fronts[0];
  assert.deepEqual(justAfterArrival.coordinates, [-160, 0]);
  assert.equal(justAfterArrival.landfall, true, "Playback can skip the exact end date");
  assert.equal(spreadFrame([], waves, -58000, "all", "all", bounds).fronts.length, 0);
});

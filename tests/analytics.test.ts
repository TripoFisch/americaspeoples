import test from "node:test";
import assert from "node:assert/strict";
import { durationBucket, normalizeAnalyticsPath } from "../src/analytics";

test("normalizeAnalyticsPath strips search queries and normalizes empty/world hashes", () => {
  assert.equal(normalizeAnalyticsPath(""), "/#world");
  assert.equal(normalizeAnalyticsPath("#"), "/#world");
  assert.equal(normalizeAnalyticsPath("#world"), "/#world");
  assert.equal(normalizeAnalyticsPath("#world?foo=bar"), "/#world");
  assert.equal(normalizeAnalyticsPath("#explore?q=secret&from=100"), "/#explore");
  assert.equal(normalizeAnalyticsPath("#atlas/africa/"), "/#atlas/africa");
  assert.equal(normalizeAnalyticsPath("#study/silk-roads"), "/#study/silk-roads");
  assert.equal(normalizeAnalyticsPath("#review/lanse-1021"), "/#review/lanse-1021");
  assert.ok(normalizeAnalyticsPath("#" + "a".repeat(300)).length <= 182);
});

test("durationBucket groups active reading seconds cleanly", () => {
  assert.equal(durationBucket(0), "<5s");
  assert.equal(durationBucket(4.9), "<5s");
  assert.equal(durationBucket(5), "5-15s");
  assert.equal(durationBucket(14), "5-15s");
  assert.equal(durationBucket(15), "15-30s");
  assert.equal(durationBucket(30), "30-60s");
  assert.equal(durationBucket(60), "1-3m");
  assert.equal(durationBucket(179), "1-3m");
  assert.equal(durationBucket(180), "3-10m");
  assert.equal(durationBucket(599), "3-10m");
  assert.equal(durationBucket(600), "10m+");
  assert.equal(durationBucket(3600), "10m+");
});

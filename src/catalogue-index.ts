import type { MapRecord } from "./model";

const indexes = new WeakMap<readonly MapRecord[], ReadonlyMap<string, MapRecord>>();

/**
 * Published catalogues have unique IDs and are replaced as a unit. Index by
 * array identity so scene navigation can resolve a few records without
 * rescanning the catalogue, and an old catalogue can still be collected.
 */
export function catalogueRecordsById(records: readonly MapRecord[]): ReadonlyMap<string, MapRecord> {
  let index = indexes.get(records);
  if (!index) {
    index = new Map(records.map(record => [record.id, record]));
    indexes.set(records, index);
  }
  return index;
}

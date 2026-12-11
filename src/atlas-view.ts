import {END_YEAR,recordInTimeline} from "./time";
import type { MapRecord } from "./model";
import { historyState } from "./history";

export type AtlasMode = "movie" | "explore";
/** Temporal eligibility is separate from layer preferences, viewport clipping,
 * uncertainty styling and playback speed. Undated evidence never enters Movie. */
export function recordsForView<T extends MapRecord>(
  records: readonly T[],
  mode: AtlasMode,
  year: number,
  endYear=END_YEAR,
): { dated: T[]; context: T[]; history: T[] } {
  const dated: T[] = [];
  const context: T[] = [];
  const history: T[] = [];
  if (mode === "movie" && year > endYear) return { dated, context, history };

  // A record may carry several dated windows. Classify it once per render and
  // preserve the catalogue order in each output bucket.
  for (const record of records) {
    if (!recordInTimeline(record, endYear)) continue;
    if (mode === "explore") {
      (record.time.kind === "unplaced" ? context : dated).push(record);
      continue;
    }
    const state = historyState(record, year);
    if (state === "active") dated.push(record);
    else if (state !== "outside") history.push(record);
  }
  return { dated, context, history };
}
export function canSelect(mode: AtlasMode, playing: boolean): boolean {
  return mode !== "movie" || !playing;
}
export function retainCurrentSelection<
  T extends { id: string; proposalKey?: string },
>(
  selected: readonly T[],
  eligible: readonly { id: string; proposalKey?: string }[],
  mode: AtlasMode,
): T[] {
  // Most playback frames have no selection. Explore also keeps its selection
  // across date changes, so neither case needs a catalogue-wide index.
  if (!selected.length || mode === "explore") return [...selected];
  // A local correction and its published base can have different dates.
  const key = (r: { id: string; proposalKey?: string }) =>
    JSON.stringify([r.id, r.proposalKey ?? null]);
  const ids = new Set(eligible.map(key));
  return selected.filter((r) => ids.has(key(r)));
}

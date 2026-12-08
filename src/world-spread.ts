import { geoDistance, geoInterpolate } from "d3-geo";
import { timelinePosition } from "./timeline";
import type { WorldEvidence, WorldWave } from "./world-model";

type Coordinates = [number, number];
export type SpreadFilter = "all" | "fossil" | "archaeology" | "genetics";
export type SpreadBounds = [number, number];
type DatedItem = WorldEvidence | WorldWave;

export interface SpreadPatch {
  lineage: string;
  coordinates: Coordinates;
  radius: number;
  phase: "dated" | "earlier";
}

export interface SpreadFront {
  lineages: string[];
  coordinates: Coordinates;
  trail: Coordinates[];
  landfall: boolean;
}

const neutral = "unassigned";
// Reviewed single corridors. Multi-branch dispersal models have no ordered itinerary.
const orderedCorridors = new Set([
  "amp-wave-beringia-pacific-coast",
  "apea-wave-sunda-wallacea-sahul",
  "family-neanderthal-altai",
  "nea-wave-altai-second",
]);

function lineageKeys(item: DatedItem, taxon: string) {
  return [...new Set(item.taxonIds
    .filter(id => taxon === "all" || id === taxon)
    .map(id => id.endsWith("-unassigned") ? neutral : id))];
}

function advanceAlongRoute(route: Coordinates[], progress: number) {
  const trail = [route[0]];
  const lengths = route.slice(1).map((point, i) => geoDistance(route[i], point));
  let remaining = lengths.reduce((sum, length) => sum + length, 0) * progress;
  for (const [i, length] of lengths.entries()) {
    if (remaining < length) {
      const coordinates = geoInterpolate(route[i], route[i + 1])(remaining / length);
      return { coordinates, trail: [...trail, coordinates] };
    }
    trail.push(route[i + 1]);
    remaining -= length;
  }
  return { coordinates: route[route.length - 1], trail };
}

/** A frame contains evidence traces and separately modeled fronts. Neither encodes population or territory. */
export function spreadFrame(
  evidence: WorldEvidence[],
  waves: WorldWave[],
  year: number,
  taxon: string,
  filter: SpreadFilter,
  [first, last]: SpreadBounds,
) {
  const patches: SpreadPatch[] = [];
  const fronts: SpreadFront[] = [];
  const position = timelinePosition(year, first, last, "log");
  for (const item of evidence) {
    if (item.start > year || !item.sourceIds.length ||
        item.kind === "movement" || (filter !== "all" && item.kind !== filter)) continue;
    const phase = year > item.end ? "earlier" : "dated";
    const age = position - timelinePosition(item.start, first, last, "log");
    // Older finds leave a trace for a limited screen-time interval.
    if (phase === "earlier" && position - timelinePosition(item.end, first, last, "log") > 0.075) continue;
    const radius = 7 + 15 * Math.min(1, Math.max(0, age / 0.045));
    for (const lineage of lineageKeys(item, taxon)) {
      patches.push({ lineage, coordinates: item.coordinates, radius, phase });
    }
  }
  for (const wave of waves) {
    if (wave.kind !== "dispersal" || !wave.sourceIds.length || wave.coordinates.length < 2 ||
        (wave.coordinates.length > 2 && !orderedCorridors.has(wave.id)) || year < wave.start) continue;
    // Keep a brief arrival trace because animation can step over the exact last year.
    const arrivalTrace = position - timelinePosition(wave.end, first, last, "log");
    if (year > wave.end && arrivalTrace > 0.006) continue;
    const lineages = lineageKeys(wave, taxon);
    if (!lineages.length) continue;
    const progress = year >= wave.end ? 1 : (year - wave.start) / (wave.end - wave.start);
    fronts.push({ lineages, ...advanceAlongRoute(wave.coordinates, progress), landfall: progress === 1 });
  }
  return { patches, fronts };
}

const focalColors = new Map([
  ["homo-sapiens", "#e9a840"],
  ["homo-neanderthalensis", "#bf86ed"],
  ["denisovans", "#4dd2cd"],
  ["homo-erectus", "#f78879"],
  ["homo-heidelbergensis", "#9ad461"],
  ["early-homo", "#73baf8"],
  ["homo-naledi", "#fb76ac"],
  ["homo-floresiensis", "#e2d865"],
  ["homo-luzonensis", "#96a6ff"],
]);

export function spreadColor(lineage: string) {
  if (lineage === neutral) return "#d1d4dc";
  const fixed = focalColors.get(lineage);
  if (fixed) return fixed;
  let hash = 0;
  for (const char of lineage) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return `hsl(${hash % 360} 65% ${61 + (hash % 5) * 3}%)`;
}

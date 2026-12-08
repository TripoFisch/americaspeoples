import type { DisplayRecord } from "./model";
import { collectGeometryPoints, coordinateRegions, type PartitionRegion } from "./region-partition";

export const exploreRegions = [
  { id: "americas", name: "Americas", center: [-91, 18], zoom: 2 },
  { id: "pacific", name: "Australia & Pacific", center: [156, -13], zoom: 2 },
  { id: "africa", name: "Africa & Middle East", center: [21, 14], zoom: 3 },
  { id: "europe", name: "Europe & Mediterranean", center: [19, 45], zoom: 3 },
  { id: "asia-pacific", name: "Asia", center: [93, 29], zoom: 2.6 },
] satisfies { id: PartitionRegion; name: string; center: [number, number]; zoom: number }[];

export type ExploreRegion = PartitionRegion | "all";

export function readExploreRegion(id: string | null): ExploreRegion {
  return exploreRegions.find(region => region.id === id)?.id ?? "all";
}

const regionsByGeometry = new WeakMap<object, Set<PartitionRegion>>();

export function recordInExploreRegion(record: DisplayRecord, region: PartitionRegion): boolean {
  if ([record.location, record.destination].some(
    point => point && coordinateRegions([point.lon, point.lat]).includes(region),
  )) return true;
  const geometry = record.overlay?.geometry;
  if (!geometry) return false;
  let regions = regionsByGeometry.get(geometry);
  if (!regions) {
    const points: [number, number][] = [];
    collectGeometryPoints(geometry.coordinates, points);
    regions = new Set(points.flatMap(coordinateRegions));
    regionsByGeometry.set(geometry, regions);
  }
  return regions.has(region);
}

export function readExploreFrame(params: URLSearchParams | null) {
  const lon = params?.get("lon");
  const lat = params?.get("lat");
  const zoom = params?.get("zoom");
  if (!lon?.trim() || !lat?.trim() || !zoom?.trim()) return null;
  const center: [number, number] = [Number(lon), Number(lat)];
  const scale = Number(zoom);
  if (!(Math.abs(center[0]) <= 180 && Math.abs(center[1]) <= 90 && scale >= 1 && scale <= 512)) return null;
  return { center, zoom: scale };
}

export const exploreStartingPoints: readonly {
  title: string;
  region: ExploreRegion;
  from: number;
  to: number;
  category?: string;
}[] = [
  { title: "Early human relatives", region: "africa", from: -6999999, to: -999999 },
  { title: "Peopling the Americas", region: "americas", from: -34999, to: -9999 },
  { title: "Pacific voyaging", region: "pacific", from: -1499, to: 1500, category: "connections" },
  { title: "Silk Roads era", region: "asia-pacific", from: -199, to: 1450 },
];

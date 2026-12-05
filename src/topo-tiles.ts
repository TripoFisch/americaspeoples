import type { GeoProjection } from "d3-geo";
import { intersectsView, rasterRects, type ViewBounds } from "./terrain";

export type TerrainBasemapMode = "topo" | "relief" | "classic";

const STORAGE_KEY = "americas-peoples-terrain-mode-v1";
const MAX_TILES_PER_VIEW = 36;
const MAX_MERCATOR_LAT = 85.05112878;

export function getSavedTerrainMode(): TerrainBasemapMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "topo" || raw === "relief" || raw === "classic") return raw;
  } catch {}
  return "topo";
}

export function saveTerrainMode(mode: TerrainBasemapMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {}
}

function latToTileY(lat: number, z: number): number {
  const clamped = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, lat));
  const rad = (clamped * Math.PI) / 180;
  const n = 2 ** z;
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  );
}

function tileBounds(z: number, x: number, y: number): [number, number, number, number] {
  const n = 2 ** z;
  const west = (x / n) * 360 - 180;
  const east = ((x + 1) / n) * 360 - 180;
  const north =
    (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  const south =
    (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 1)) / n))) * 180) / Math.PI;
  return [west, south, east, north];
}

function inUsgsCoverage(lon: number, lat: number): boolean {
  // Contiguous US
  if (lon >= -125.0 && lon <= -66.5 && lat >= 24.4 && lat <= 49.5) return true;
  // Alaska
  if (lon >= -179.0 && lon <= -129.5 && lat >= 51.0 && lat <= 71.5) return true;
  // Hawaiʻi
  if (lon >= -161.0 && lon <= -154.5 && lat >= 18.8 && lat <= 22.5) return true;
  // Puerto Rico & USVI
  if (lon >= -67.5 && lon <= -64.5 && lat >= 17.6 && lat <= 18.6) return true;
  return false;
}

function tileUrl(
  mode: TerrainBasemapMode,
  z: number,
  x: number,
  y: number,
  centerLon: number,
  centerLat: number,
): string {
  const isUs = inUsgsCoverage(centerLon, centerLat);
  if (mode === "relief") {
    if (isUs && z >= 9) {
      return `https://basemap.nationalmap.gov/arcgis/rest/services/USGSShadedReliefOnly/MapServer/tile/${z}/${y}/${x}`;
    }
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/${z}/${y}/${x}`;
  }
  // mode === "topo"
  if (isUs && z >= 9) {
    return `https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://tile.opentopomap.org/${z}/${x}/${y}.png`;
}

export interface TopoRenderResult {
  key: string;
  html: string;
  active: boolean;
  attribution: string;
}

export function terrainAttribution(mode: TerrainBasemapMode, active: boolean): string {
  if (!active || mode === "classic") {
    return "Modern coastlines · Natural Earth + USGS 3DEP";
  }
  if (mode === "relief") {
    return "Terrain: Esri World Shaded Relief + USGS 3DEP (Public Domain) · Natural Earth";
  }
  return "Topography: USGS National Map (Public Domain) + OpenTopoMap (CC BY-SA 3.0) · © OpenStreetMap";
}

/**
 * Generates high-resolution public topographic or shaded-relief SVG <image> tiles
 * registered directly to the active equirectangular GeoProjection.
 *
 * Activates automatically once zoomed in (pixelsPerDeg >= 10), keeping zoomed-out
 * global views zero-latency and zero-external-request via local Natural Earth relief.
 */
export function topoTilesForView(
  projection: GeoProjection,
  zoom: number,
  view: ViewBounds | undefined,
  mode: TerrainBasemapMode,
  viewportPixelScale = 1,
): TopoRenderResult {
  const inactive: TopoRenderResult = {
    key: `${mode}:off`,
    html: "",
    active: false,
    attribution: terrainAttribution(mode, false),
  };
  if (mode === "classic" || !view) return inactive;
  if (typeof window !== "undefined" && window.location.protocol === "file:") {
    return inactive;
  }

  const unit = (projection.scale() * Math.PI) / 180;
  const pixelsPerDeg = unit * zoom * Math.max(0.5, viewportPixelScale);
  // Activate public topo tiles once zoomed past continental overview (~3.5x on a 1000px map)
  if (pixelsPerDeg < 9.5) return inactive;

  const [[vx0, vy0], [vx1, vy1]] = view;
  const rotation = projection.rotate()[0];
  const origin = projection([-rotation, 0]);
  if (!origin) return inactive;

  const north = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, (origin[1] - vy0) / unit));
  const south = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, (origin[1] - vy1) / unit));
  if (north <= south) return inactive;

  const lonSpan = (vx1 - vx0) / unit;
  const westUnwrapped = (vx0 - origin[0]) / unit - rotation;
  const eastUnwrapped = (vx1 - origin[0]) / unit - rotation;
  const centerLat = (north + south) / 2;
  const centerLon = (((westUnwrapped + eastUnwrapped) / 2 + 540) % 360) - 180;

  const maxZ =
    mode === "relief"
      ? inUsgsCoverage(centerLon, centerLat)
        ? 15
        : 13
      : 15;
  let z = Math.max(5, Math.min(maxZ, Math.floor(Math.log2((pixelsPerDeg * 360) / 256)) + 1));

  // Choose tile grid and cap total tiles per frame for snappy rendering
  let xMin = 0;
  let xMax = 0;
  let yMin = 0;
  let yMax = 0;
  while (z >= 5) {
    const n = 2 ** z;
    yMin = Math.max(0, Math.min(n - 1, latToTileY(north, z)));
    yMax = Math.max(0, Math.min(n - 1, latToTileY(south, z)));
    if (lonSpan >= 355) {
      xMin = 0;
      xMax = n - 1;
    } else {
      xMin = Math.floor(((westUnwrapped + 180) / 360) * n);
      xMax = Math.floor(((eastUnwrapped + 180) / 360) * n);
    }
    const count = (xMax - xMin + 1) * (yMax - yMin + 1);
    if (count <= MAX_TILES_PER_VIEW || z === 5) break;
    z -= 1;
  }

  const n = 2 ** z;
  const pad = Math.min(0.6, 0.5 / Math.max(1, zoom));
  const parts: string[] = [];
  const keyParts: string[] = [mode, String(z)];

  for (let ty = yMin; ty <= yMax; ty++) {
    for (let rawTx = xMin; rawTx <= xMax; rawTx++) {
      const tx = ((rawTx % n) + n) % n;
      const bounds = tileBounds(z, tx, ty);
      const rects = rasterRects(projection, bounds).filter((r) =>
        intersectsView(
          [
            [r.x, r.y],
            [r.x + r.width, r.y + r.height],
          ],
          view,
        ),
      );
      if (!rects.length) continue;
      const cLon = (bounds[0] + bounds[2]) / 2;
      const cLat = (bounds[1] + bounds[3]) / 2;
      const url = tileUrl(mode, z, tx, ty, cLon, cLat);
      keyParts.push(`${tx}/${ty}`);
      for (const r of rects) {
        parts.push(
          `<image href="${url}" x="${(r.x - pad).toFixed(4)}" y="${(r.y - pad).toFixed(4)}" width="${(r.width + pad * 2).toFixed(4)}" height="${(r.height + pad * 2).toFixed(4)}" preserveAspectRatio="none"/>`,
        );
      }
    }
  }

  if (!parts.length) return inactive;
  return {
    key: keyParts.join(","),
    html: parts.join(""),
    active: true,
    attribution: terrainAttribution(mode, true),
  };
}

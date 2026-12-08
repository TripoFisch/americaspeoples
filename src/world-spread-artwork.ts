import type { GeoPath, GeoProjection } from "d3-geo";
import { spreadColor, type spreadFrame } from "./world-spread";

type Frame = ReturnType<typeof spreadFrame>;

export function spreadArtwork(frame: Frame, projection: GeoProjection, path: GeoPath, zoom: number) {
  const groups = new Map<string, Map<string, string>>();
  const lineages = new Set<string>();
  for (const patch of frame.patches) {
    const point = projection(patch.coordinates);
    if (!point) continue;
    const [x, y] = point;
    const key = patch.phase + "/" + patch.lineage;
    let circles = groups.get(key);
    if (!circles) groups.set(key, circles = new Map());
    const cell = Math.round(x / 5) + "/" + Math.round(y / 5);
    const radius = patch.radius / Math.sqrt(zoom) * (patch.phase === "earlier" ? 0.75 : 1);
    circles.set(cell, `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}"/>`);
    lineages.add(patch.lineage);
  }

  const routes: string[] = [];
  for (const front of frame.fronts) {
    const point = projection(front.coordinates);
    if (!point) continue;
    const [x, y] = point;
    const shared = front.lineages.length > 1;
    if (!shared) lineages.add(front.lineages[0]);
    const color = shared ? "#f4ebd4" : spreadColor(front.lineages[0]);
    if (front.trail.length > 1) {
      const d = path({ type: "LineString", coordinates: front.trail });
      if (d) routes.push(`<path class="spread-route" stroke="${color}" d="${d}"/>`);
    }
    routes.push(`<circle class="spread-front" cx="${x}" cy="${y}" r="${3 / Math.sqrt(zoom)}" fill="${color}"/>`);
    if (front.landfall) {
      routes.push(`<circle class="spread-landfall" cx="${x}" cy="${y}" r="${11 / Math.sqrt(zoom)}" fill="${color}" clip-path="url(#family-land-clip)" filter="url(#spread-soft-edge)"/>`);
    }
  }

  const patches = [...groups.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([key, circles]) => {
    const [phase, lineage] = key.split("/");
    return `<g class="spread-patch ${phase}" fill="${spreadColor(lineage)}" filter="url(#spread-soft-edge)">${[...circles.values()].join("")}</g>`;
  }).join("");
  return {
    markup: `<g class="spread-land" clip-path="url(#family-land-clip)">${patches}</g><g>${routes.join("")}</g>`,
    lineages: [...lineages].sort(),
  };
}

import { esc } from "./dom";
import type { WorldRegion } from "./world-model";

export function mobileRegionPicker(
  regions: readonly { id: WorldRegion; title: string }[],
  href: (id: WorldRegion) => string,
): string {
  return `<nav class="mobile-region-picker" aria-label="Choose a region"><strong>Choose a region</strong><ul>${regions.map(region => `<li><a href="${esc(href(region.id))}">${esc(region.title)}</a></li>`).join("")}</ul></nav>`;
}

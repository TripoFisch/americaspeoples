import {
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { esc } from "./dom";

export interface OriginStoryPin {
  id: string;
  label: string;
  region: string;
  coordinates: [number, number];
  href: string;
  color: string;
}

export const ORIGIN_STORY_PINS: readonly OriginStoryPin[] = [
  {
    id: "turtle-island-raven",
    label: "Turtle Island & Raven",
    region: "North America",
    coordinates: [-96, 48],
    href: "sites/world-origin-stories-americas.html",
    color: "#FA742A",
  },
  {
    id: "dine-hopi",
    label: "Diné & Hopi Emergence",
    region: "US Southwest",
    coordinates: [-112, 34],
    href: "sites/world-origin-stories-americas.html",
    color: "#FA742A",
  },
  {
    id: "five-suns-popol-vuh",
    label: "Five Suns & Popol Vuh",
    region: "Mesoamerica",
    coordinates: [-92, 16],
    href: "sites/world-origin-stories-americas.html",
    color: "#FA742A",
  },
  {
    id: "viracocha-titicaca",
    label: "Viracocha & Lake Titicaca",
    region: "Andes",
    coordinates: [-72, -16],
    href: "sites/world-origin-stories-south-america.html",
    color: "#FA742A",
  },
  {
    id: "anaconda-guarani",
    label: "Anaconda Canoe & Guarani",
    region: "Amazon & Paraná",
    coordinates: [-54, -5],
    href: "sites/world-origin-stories-south-america.html",
    color: "#FA742A",
  },
  {
    id: "mapuche-peaks",
    label: "Mapuche Flood Peaks",
    region: "Southern Cone",
    coordinates: [-71, -39],
    href: "sites/world-origin-stories-south-america.html",
    color: "#FA742A",
  },
  {
    id: "norse-eddas",
    label: "Norse Eddas",
    region: "Northern Europe",
    coordinates: [14, 62],
    href: "sites/world-origin-stories-near-east-europe.html",
    color: "#97C798",
  },
  {
    id: "greek-hesiod",
    label: "Hesiod & Prometheus",
    region: "Eastern Mediterranean",
    coordinates: [22, 39],
    href: "sites/world-origin-stories-near-east-europe.html",
    color: "#97C798",
  },
  {
    id: "mesopotamia-abrahamic",
    label: "Mesopotamia & Abrahamic",
    region: "Near East",
    coordinates: [44, 33],
    href: "sites/world-origin-stories-near-east-europe.html",
    color: "#97C798",
  },
  {
    id: "ancient-egypt",
    label: "Ancient Egypt",
    region: "Nile Valley",
    coordinates: [31, 24],
    href: "sites/world-origin-stories-africa.html",
    color: "#72B273",
  },
  {
    id: "ile-ife-dogon",
    label: "Ilé-Ifẹ̀, Mande & Dogon",
    region: "West Africa",
    coordinates: [2, 9],
    href: "sites/world-origin-stories-africa.html",
    color: "#72B273",
  },
  {
    id: "zulu-san",
    label: "Zulu & San Traditions",
    region: "Southern Africa",
    coordinates: [25, -26],
    href: "sites/world-origin-stories-africa.html",
    color: "#72B273",
  },
  {
    id: "rigveda-south-asia",
    label: "Rigveda & South Asia",
    region: "South Asia",
    coordinates: [78, 21],
    href: "sites/world-origin-stories-asia-pacific.html",
    color: "#DCEBDD",
  },
  {
    id: "east-asia-origins",
    label: "Pangu, Nüwa, Kojiki & Dangun",
    region: "East Asia",
    coordinates: [118, 35],
    href: "sites/world-origin-stories-asia-pacific.html",
    color: "#DCEBDD",
  },
  {
    id: "australian-dreaming",
    label: "The Dreaming (Tjukurpa)",
    region: "Australia",
    coordinates: [134, -24],
    href: "sites/world-origin-stories-australia.html",
    color: "#84BEC4",
  },
  {
    id: "aotearoa-rangi-papa",
    label: "Rangi & Papa (Te Kore)",
    region: "Aotearoa / New Zealand",
    coordinates: [174, -41],
    href: "sites/world-origin-stories-asia-pacific.html",
    color: "#84BEC4",
  },
  {
    id: "samoa-tagaloa",
    label: "Tagaloa's Ocean World",
    region: "Samoa & Central Polynesia",
    coordinates: [-171, -14],
    href: "sites/world-origin-stories-asia-pacific.html",
    color: "#84BEC4",
  },
  {
    id: "hawaii-kumulipo",
    label: "The Kumulipo",
    region: "Hawaiʻi",
    coordinates: [-156, 20],
    href: "sites/world-origin-stories-asia-pacific.html",
    color: "#84BEC4",
  },
];

const VIEW_PRESETS: Record<string, [number, number]> = {
  americas: [-85, 8],
  europe: [24, 38],
  africa: [20, 4],
  asia: [98, 26],
  pacific: [158, -18],
};

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function overlaps(a: Box, b: Box): boolean {
  return !(a.x2 + 6 < b.x1 || a.x1 - 6 > b.x2 || a.y2 + 4 < b.y1 || a.y1 - 4 > b.y2);
}

export function mountOriginStoriesGlobe(
  host: HTMLElement,
  land: any,
): () => void {
  const section = host.querySelector<HTMLElement>(".origin-globe-band");
  const svg = section?.querySelector<SVGSVGElement>("#origin-stories-globe");
  if (!section || !svg) return () => {};

  let rotation = -78;
  let latitude = 14;
  let drag: { x: number; y: number; lon: number; lat: number } | undefined;
  let moved = false;
  let disposed = false;

  const cx = 410;
  const cy = 210;
  const radius = 184;

  const draw = () => {
    if (disposed) return;
    const p = geoOrthographic()
      .rotate([-rotation, -latitude])
      .translate([cx, cy])
      .scale(radius);
    const path = geoPath(p);

    const visible = ORIGIN_STORY_PINS.map((pin) => ({
      pin,
      dist: geoDistance(pin.coordinates, [rotation, latitude]),
    }))
      .filter((item) => item.dist < Math.PI / 2 - 0.08)
      .sort((a, b) => a.dist - b.dist);

    const placed: Box[] = [];
    const pinMarkup: string[] = [];

    for (const { pin } of visible) {
      const loc = p(pin.coordinates);
      if (!loc) continue;
      const [px, py] = loc;
      const pillW = Math.max(138, Math.min(212, pin.label.length * 7.2 + 28));
      const pillH = 34;

      const side = px >= cx ? 1 : -1;
      const candidates: [number, number][] = [
        [px + side * (pillW / 2 + 18), py],
        [px + side * (pillW / 2 + 26), py - 28],
        [px + side * (pillW / 2 + 26), py + 28],
        [px, py - 34],
        [px, py + 34],
        [px - side * (pillW / 2 + 18), py],
        [px + side * (pillW / 2 + 48), py - 52],
        [px + side * (pillW / 2 + 48), py + 52],
        [px, py - 68],
        [px, py + 68],
      ];

      let chosen: [number, number] | undefined;
      for (const [rawX, rawY] of candidates) {
        const lx = Math.max(pillW / 2 + 8, Math.min(820 - pillW / 2 - 8, rawX));
        const ly = Math.max(pillH / 2 + 8, Math.min(420 - pillH / 2 - 8, rawY));
        const box: Box = {
          x1: lx - pillW / 2,
          y1: ly - pillH / 2,
          x2: lx + pillW / 2,
          y2: ly + pillH / 2,
        };
        if (!placed.some((b) => overlaps(box, b))) {
          placed.push(box);
          chosen = [lx, ly];
          break;
        }
      }

      if (!chosen) continue;
      const [lx, ly] = chosen;
      pinMarkup.push(
        `<a href="${esc(pin.href)}" class="origin-globe-pin" data-origin-pin="${esc(pin.id)}" aria-label="${esc(pin.label)} (${esc(pin.region)}) — open origin-story guide">` +
          `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${pin.color}"/>` +
          `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${pin.color}"/>` +
          `<g transform="translate(${lx.toFixed(1)},${ly.toFixed(1)})">` +
          `<rect x="${(-pillW / 2).toFixed(1)}" y="${(-pillH / 2).toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH}" rx="7"/>` +
          `<text text-anchor="middle" y="-2" fill="${pin.color}" class="origin-pin-title">${esc(pin.label)}</text>` +
          `<text text-anchor="middle" y="11" class="origin-pin-region">${esc(pin.region)}</text>` +
          `</g></a>`,
      );
    }

    svg.innerHTML =
      `<defs><radialGradient id="origin-globe-sea"><stop offset="0%" stop-color="#354047"/><stop offset="100%" stop-color="#10171A"/></radialGradient></defs>` +
      `<path class="origin-globe-ocean" d="${path({ type: "Sphere" }) ?? ""}"/>` +
      `<path class="origin-globe-graticule" d="${path(geoGraticule10()) ?? ""}"/>` +
      `<path class="origin-globe-land" d="${path(land) ?? ""}"/>` +
      pinMarkup.join("");
  };

  const setActivePreset = (activeKey?: string) => {
    for (const btn of section.querySelectorAll<HTMLButtonElement>("[data-origin-view]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.originView === activeKey));
    }
  };

  for (const btn of section.querySelectorAll<HTMLButtonElement>("[data-origin-view]")) {
    btn.onclick = () => {
      const key = btn.dataset.originView;
      const preset = key ? VIEW_PRESETS[key] : undefined;
      if (!preset) return;
      [rotation, latitude] = preset;
      setActivePreset(key);
      draw();
    };
  }

  const westBtn = section.querySelector<HTMLButtonElement>("#origin-globe-west");
  const eastBtn = section.querySelector<HTMLButtonElement>("#origin-globe-east");
  if (westBtn) {
    westBtn.onclick = () => {
      rotation -= 40;
      setActivePreset();
      draw();
    };
  }
  if (eastBtn) {
    eastBtn.onclick = () => {
      rotation += 40;
      setActivePreset();
      draw();
    };
  }

  svg.onpointerdown = (e) => {
    if ((e.target as Element)?.closest(".origin-globe-pin")) return;
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, lon: rotation, lat: latitude };
    moved = false;
    svg.setPointerCapture(e.pointerId);
    svg.style.cursor = "grabbing";
  };
  svg.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) moved = true;
    rotation = drag.lon - dx * 0.4;
    latitude = Math.max(-55, Math.min(55, drag.lat + dy * 0.32));
    setActivePreset();
    draw();
  };
  const endDrag = (e: PointerEvent) => {
    if (!drag) return;
    drag = undefined;
    svg.style.cursor = "grab";
    if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
  };
  svg.onpointerup = endDrag;
  svg.onpointercancel = endDrag;
  svg.onclick = (e) => {
    if (moved) {
      e.preventDefault();
      moved = false;
    }
  };

  setActivePreset("americas");
  draw();

  return () => {
    disposed = true;
    svg.onpointerdown =
      svg.onpointermove =
      svg.onpointerup =
      svg.onpointercancel =
      svg.onclick =
        null;
  };
}

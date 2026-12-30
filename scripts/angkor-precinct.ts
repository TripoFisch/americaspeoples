import precinct from '../data/angkor-wat-precinct.json';
import { mapViewerStart } from '../src/guide-map-viewer';

const west = 103.8581;
const east = 103.8748;
const north = 13.4193;
const south = 13.4056;
const width = 900;
const mercatorY = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360));
const scale = width / ((east - west) * Math.PI / 180);
const height = Math.ceil((mercatorY(north) - mercatorY(south)) * scale);

function project(lon: number, lat: number): [number, number] {
  return [(lon - west) * Math.PI / 180 * scale, (mercatorY(north) - mercatorY(lat)) * scale];
}

const landmarks = [
  { label: 'Western causeway', lon: 103.8605, lat: 13.41252, dx: -12, dy: 71 },
  { id: 'west-gate', label: 'Western entrance gate · 3D', lon: 103.86181, lat: 13.41251, dx: -19, dy: -61, href: '#model-3d' },
  { id: 'northern-outer-library', label: 'Northern outer library · 3D', lon: 103.86353, lat: 13.41277, dx: -15, dy: -66, href: '#model-3d' },
  { id: 'southern-outer-library', label: 'Southern outer library · 3D', lon: 103.86352, lat: 13.41220, dx: -13, dy: 72, href: '#model-3d' },
  { label: 'North and south ponds', lon: 103.86458, lat: 13.41278, dx: 47, dy: -71 },
  { id: 'temple-overview', label: 'Central temple · 3D', lon: 103.86694, lat: 13.41245, dx: 87, dy: -59, href: '#model-3d' },
  { id: 'east-gate', label: 'East gate · 3D', lon: 103.87132, lat: 13.41238, dx: -5, dy: 61, href: '#model-3d' },
  { label: 'Outer enclosure', lon: 103.86936, lat: 13.41611, dx: -14, dy: 52 },
  { id: 'northern-inner-library', label: 'Northern inner library · 3D', lon: 103.866107, lat: 13.413078, dx: -4, dy: -106, href: '#model-3d' },
  { id: 'southern-inner-library', label: 'Southern inner library · 3D', lon: 103.866111, lat: 13.411863, dx: -4, dy: 106, href: '#model-3d' },
  { id: 'terrace-of-honor', label: 'Terrace of Honor · 3D', lon: 103.86549, lat: 13.41247, dx: -46, dy: 65, href: '#model-3d' },
  { id: 'cruciform-galleries', label: 'Cruciform galleries · 3D', lon: 103.86611, lat: 13.41246, dx: 57, dy: 70, href: '#model-3d' },
  { id: 'outer-gallery', label: 'Outer temple galleries · 3D', lon: 103.86710, lat: 13.41320, dx: 34, dy: -106, href: '#model-3d' },
  { id: 'western-temple-pavilion', label: 'Western temple pavilion · 3D', lon: 103.86588, lat: 13.41247, dx: -28, dy: -63, href: '#model-3d' },
  { id: 'middle-gallery', label: 'Middle enclosure · 3D', lon: 103.86739, lat: 13.41204, dx: 86, dy: 64, href: '#model-3d' },
  { id: 'upper-libraries', label: 'Upper libraries · 3D', lon: 103.86649, lat: 13.41246, dx: -79, dy: 112, href: '#model-3d' },
  { id: 'central-gallery', label: 'Bakan and five towers · 3D', lon: 103.86693, lat: 13.41246, dx: -16, dy: -77, href: '#model-3d' },
  { id: 'north-gate', label: 'North gate · 3D', lon: 103.86694, lat: 13.41614, dx: -44, dy: -53, href: '#model-3d' },
  { id: 'south-gate', label: 'South gate · 3D', lon: 103.86693, lat: 13.40881, dx: -44, dy: 52, href: '#model-3d' },
  { id: 'chey-non-stupa', label: 'Chey Non stupa · 3D', lon: 103.86794, lat: 13.41257, dx: 86, dy: 11, href: '#model-3d' },
  { id: 'northern-pagoda', label: 'Northern pagoda · 3D', lon: 103.86445, lat: 13.41371, dx: -35, dy: -78, href: '#model-3d' },
  { id: 'southern-pagoda', label: 'Southern pagoda · 3D', lon: 103.86634, lat: 13.41054, dx: 81, dy: 69, href: '#model-3d' },
] as const;

export function angkorPrecinctHTML(terrain?: {bounds: number[]}): string {
  const relief = terrain && (() => {
    const [left, bottom, right, top] = terrain.bounds;
    const [x, y] = project(left, top);
    const [x2, y2] = project(right, bottom);
    return `<image href="../guide-terrain/world-angkor-wat.webp" x="${x}" y="${y}" width="${x2 - x}" height="${y2 - y}" preserveAspectRatio="none" opacity=".35" pointer-events="none"/>`;
  })();
  const shapes = precinct.features.map(({id, layer, paths}) => {
    const path = paths.map(points => points.map(([lon, lat], i) => {
      const [x, y] = project(lon, lat);
      return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
    }).join('') + (layer === 'path' || layer === 'wall' ? '' : 'Z')).join('');
    const camera = id.startsWith('north-pagoda-') ? 'north-pagoda-stupas' : id;
    const primary = layer === 'footprint';
    const label = landmarks.find(item => 'href' in item && item.id === id)?.label ??
      id.replaceAll('-', ' ').replace(/^./, ch => ch.toUpperCase()) + ' · 3D';
    const shape = `<path ${layer === 'footprint' ? 'data-precinct-footprint' : 'data-precinct-feature'}="${id}" class="angkor-${layer}${primary ? ' angkor-modeled' : ''}" fill-rule="evenodd" d="${path}"/>`;
    return primary ? `<a data-camera-link="${camera}" href="#model-3d" aria-label="${label}">${shape}</a>` : shape;
  }).join('');
  const labels = landmarks.map((landmark, index) => {
    const { label, lon, lat, dx, dy } = landmark;
    const [x, y] = project(lon, lat);
    const lx = x + dx;
    const ly = y + dy;
    const leader = `<path d="M${x},${y}L${lx},${ly}" aria-hidden="true" pointer-events="none"/>`;
    const marker = `<circle cx="${lx}" cy="${ly}" r="13"/><text x="${lx}" y="${ly + 5}" text-anchor="middle">${index + 1}</text>`;
    const camera = 'id' in landmark ? ` data-camera-link="${landmark.id}"` : '';
    return `${leader}<a${camera} href="${'href' in landmark ? landmark.href : `#angkor-landmark-${index + 1}`}" aria-label="${label}">${marker}</a>`;
  }).join('');
  const key = landmarks.map((landmark, index) => `<li id="angkor-landmark-${index + 1}">${'href' in landmark ? `<a data-camera-link="${landmark.id}" href="${landmark.href}">${landmark.label}</a>` : landmark.label}</li>`).join('');
  const metresPerUnit = 6378137 * Math.cos(13.4125 * Math.PI / 180) / scale;
  const scaleBar = 200 / metresPerUnit;
  return `<section id="angkor-precinct" aria-labelledby="angkor-precinct-heading">
    <h2 id="angkor-precinct-heading">Angkor Wat precinct</h2>
    <figure class="world-map">${mapViewerStart('Angkor Wat precinct')}
      <svg class="angkor-precinct-map" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="group" aria-label="North-up plan of Angkor Wat. Use the numbered landmarks or the key below.">
        <defs><clipPath id="angkor-precinct-extent"><rect width="${width}" height="${height}"/></clipPath></defs>
        <rect width="${width}" height="${height}" fill="#e8edda"/>
        <g clip-path="url(#angkor-precinct-extent)">${relief ?? ''}${shapes}</g>
        <g class="angkor-map-markers">${labels}</g>
        <g class="angkor-map-scale" aria-hidden="true"><text x="30" y="42">↑ N</text><path d="M29,${height - 38}h${scaleBar}"/><text x="30" y="${height - 48}">200 m</text></g>
      </svg></div></div>
      <figcaption>Choose a green footprint or a 3D link below to frame that landmark in the viewer. Blue marks the moat and ponds. The relief shows the regional setting. <a href="${precinct.source}">© OpenStreetMap contributors (${precinct.license})</a> · <a href="https://www.jstage.jst.go.jp/article/jgtr/6/2/6_121/_pdf#page=2">Published site plan</a> · <a href="../guide-terrain/sources.json">Relief sources</a>.</figcaption>
    </figure>
    <ol class="angkor-precinct-key">${key}</ol>
  </section>`;
}

export const angkorPrecinctCSS = `
#angkor-precinct{margin:2rem 0 2.6rem}
.angkor-precinct-map .angkor-water{fill:#a3c9cb;stroke:#528187;stroke-width:1.25}
.angkor-precinct-map .angkor-boundary{fill:none;stroke:#576858;stroke-width:2;stroke-dasharray:5 4}
.angkor-precinct-map .angkor-wall{fill:none;stroke:#604a35;stroke-width:2.3}
.angkor-precinct-map .angkor-path{fill:none;stroke:#967653;stroke-width:3}
.angkor-precinct-map .angkor-crossing,.angkor-precinct-map .angkor-footprint{fill:#d6bc98;stroke:#715338;stroke-width:1.25}
.angkor-precinct-map .angkor-modeled{fill:#528b58;stroke:#204624;stroke-width:2.5}
.angkor-precinct-map a:hover .angkor-modeled,.angkor-precinct-map a:focus-visible .angkor-modeled{fill:#b7d8a5;stroke:#173d22;stroke-width:4}
.angkor-map-markers path{stroke:#173d37;stroke-width:1.7}
.angkor-map-markers circle{fill:#244d40;stroke:#f6f4e8;stroke-width:2}
.angkor-map-markers a:hover circle,.angkor-map-markers a:focus-visible circle{fill:#874007;stroke:#fff}
.angkor-map-markers text{fill:#fff;font:700 15px system-ui,sans-serif;pointer-events:none}
.angkor-map-scale{fill:#203c31;font:700 17px system-ui,sans-serif}
.angkor-map-scale path{stroke:#203c31;stroke-width:4}
.angkor-precinct-key{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.4rem 2rem;padding-inline-start:1.7rem}
.angkor-precinct-key li:target{background:#dcebdd}
`;

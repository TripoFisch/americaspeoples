import {readFileSync} from 'node:fs';
import {roadMapHTML,type RoadNetwork} from '../src/road-map';

const anchors={quito:'inca-road-quito','huanuco-pampa':'huanuco-pampa',cusco:'section-0',mendoza:'inca-road-mendoza'};

export function incaRoadOpening(network:RoadNetwork):string {
  const geo=JSON.parse(readFileSync('data/land.geojson','utf8')) as {
    features:{geometry:{type:'Polygon';coordinates:number[][][]}|{type:'MultiPolygon';coordinates:number[][][][]}}[]
  };
  const land=geo.features.flatMap(({geometry})=>geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates)
    .map(polygon=>polygon[0])
    .filter(ring=>ring.some(([lon,lat])=>lon>=-96&&lon<=-52&&lat>=-40&&lat<=8));
  return `<section id="roads" class="inca-road-opening" aria-labelledby="inca-road-heading">
    <h2 id="inca-road-heading">The Qhapaq Ñan highland corridor</h2>
    <div class="inca-road-layout">
      <div>${roadMapHTML(network,{compact:true,placeAnchors:anchors,land})}<p class="inca-coast-credit">Modern coastline from <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</p></div>
      <nav class="inca-road-key" aria-label="Andean road places and chapters">
        <div><h3>Places on the highland axis</h3>
        <ul>
          <li id="inca-road-quito"><a href="https://whc.unesco.org/en/list/2/">Quito ↗</a></li>
          <li><a href="#huanuco-pampa">Huánuco Pampa</a></li>
          <li><a href="#section-0">Cusco</a></li>
          <li id="inca-road-mendoza"><a href="https://recursos.mendoza.edu.ar/monumento-10-plaza-pedro-del-castillo/">Mendoza region ↗</a></li>
        </ul></div>
        <div><h3>Maps and chapters</h3>
        <ul>
          <li><a href="https://whc.unesco.org/en/list/1459/maps/">UNESCO road-section maps ↗</a></li>
          <li><a href="#section-1">How the roads worked</a></li>
          <li><a href="#section-3">Languages of the Inca world</a></li>
          <li><a href="machu-picchu.html#place-map">Machu Picchu and the Inca heartland</a></li>
        </ul></div>
      </nav>
    </div>
  </section>`;
}

export const incaRoadOpeningCSS=`
.inca-road-opening{margin:1.5rem 0 2rem}
.inca-road-opening>h2{margin:0 0 .75rem}
.inca-road-layout{display:grid;grid-template-columns:minmax(0,385px) minmax(245px,1fr);align-items:start;gap:1.3rem}
.inca-road-opening .road-map{margin:0}
.inca-road-opening .road-map a:hover circle[data-node],.inca-road-opening .road-map a:focus-visible circle[data-node]{fill:#537c45}
.inca-road-opening figcaption p{margin:.5rem 0}
.inca-road-key{display:grid;grid-template-columns:1fr 1fr;gap:1rem;padding:.9rem 1.2rem;border:1px solid #b7c8ba;border-radius:8px;background:#f2f6f3}
.inca-road-key h3{margin:0 0 .3rem}
.inca-road-key ul{list-style:none;padding:0;margin:0 0 .9rem}
.inca-road-key ul:last-child{margin-bottom:0}
.inca-road-key li{padding:.36rem 0}
.inca-road-key li:target,#huanuco-pampa:target>*{background:#e2eedb}
.inca-coast-credit{font-size:.82rem;color:#394c49}
#huanuco-pampa{scroll-margin-top:7rem}
@media(max-width:700px){.inca-road-layout{grid-template-columns:1fr;gap:.85rem}}
`;

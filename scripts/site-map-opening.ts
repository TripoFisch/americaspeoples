import {esc} from '../src/dom';
import {guideMapScale,projectGuideMapPoint,type GuideMap} from '../src/site-overview-map';

interface Place {
  id: string;
  name: string;
  record: string;
  section?: number;
  offset?: [number,number];
}

interface Opening {
  title: string;
  caption: string;
  groups: {heading:string;tone:string;places:Place[]}[];
  links: {href:string;label:string}[];
}

const openings: Partial<Record<string,Opening>> = {
  'mesa-verde': {
    title: 'Mesa tops and cliff dwellings',
    caption: 'Chapin Mesa lies east of Wetherill Mesa. Far View marks the mesa-top settlement area. The numbered places link to their entries in this guide.',
    groups: [
      {heading:'Chapin Mesa',tone:'green',places:[
        {id:'cliff-palace',name:'Cliff Palace',record:'site-mesa-cliff-palace',offset:[-13,-5]},
        {id:'balcony-house',name:'Balcony House',record:'site-mesa-balcony-house',offset:[21,8]},
        {id:'spruce-tree-house',name:'Spruce Tree House',record:'site-mesa-spruce-tree-house'},
      ]},
      {heading:'Wetherill Mesa',tone:'rust',places:[
        {id:'long-house',name:'Long House',record:'site-mesa-long-house'},
        {id:'step-house',name:'Step House',record:'site-mesa-step-house-masonry',offset:[-12,-19]},
      ]},
      {heading:'Mesa-top community',tone:'blue',places:[
        {id:'far-view',name:'Far View Community',record:'site-mesa-far-view-house',section:1},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#site-overview-mesa-verde-area-heading',label:'Whole park terrain'},
      {href:'#map-mesa-verde-nps-park',label:'Park Service map'},
      {href:'#model-3d',label:'3D views'},
    ],
  },
  hovenweep: {
    title: 'Canyon groups and Goodman Point',
    caption: 'Cajon lies southwest of Square Tower. Goodman Point lies farther east, near Cortez. Horseshoe and Hackberry share a boundary on the Park Service map.',
    groups: [
      {heading:'Canyon groups',tone:'green',places:[
        {id:'cajon',name:'Cajon',record:'hovenweep-cajon'},
        {id:'square-tower',name:'Square Tower Group',record:'hovenweep-square-tower'},
        {id:'holly',name:'Holly',record:'hovenweep-holly',offset:[-5,45]},
        {id:'horseshoe',name:'Horseshoe',record:'hovenweep-horseshoe',offset:[-22,-37]},
        {id:'hackberry',name:'Hackberry',record:'hovenweep-hackberry',offset:[30,17]},
        {id:'cutthroat-castle',name:'Cutthroat Castle',record:'hovenweep-cutthroat-castle'},
      ]},
      {heading:'Montezuma Valley',tone:'blue',places:[
        {id:'goodman-point',name:'Goodman Point',record:'hovenweep-goodman-point-pueblo'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#map-hovenweep-nps-regional-relief',label:'Park Service map'},
      {href:'hovenweep-castle.html#village-plans',label:'Square Tower Group plans ↗'},
    ],
  },
};

export function siteMapOpening(
  id:string,
  maps:readonly GuideMap[],
  sections:readonly {rows:readonly {name:string}[]}[],
): {html:string;rowIds:Map<string,string>}|null {
  const config=openings[id];
  if(!config)return null;
  const map=maps.find(candidate=>candidate.id===id);
  if(!map)throw Error('Opening terrain missing for '+id);
  const height=map.pixels?.[1]??600;
  const rowIds=new Map<string,string>();
  const markers:string[]=[];
  const groups=config.groups.map(group=>{
    const links=group.places.map(place=>{
      const sectionIndex=place.section??0;
      const rowIndex=sections[sectionIndex]?.rows.findIndex(row=>row.name===place.name)??-1;
      const point=map.points.find(candidate=>candidate.recordIds.includes(place.record));
      if(!point||rowIndex<0)throw Error(`Missing opening map anchor for ${id}: ${place.name}`);
      const number=markers.length+1;
      const destination='place-'+place.id;
      rowIds.set(sectionIndex+'-'+rowIndex,destination);
      const [x,y]=projectGuideMapPoint(map,point);
      const [dx,dy]=place.offset??[0,0];
      const leader=place.offset?`<i aria-hidden="true" style="width:${Math.hypot(dx,dy).toFixed(1)}px;transform:rotate(${Math.atan2(dy,dx)}rad)"></i>`:'';
      markers.push(`<span class="guide-place-position ${group.tone}" style="left:${(x/12).toFixed(3)}%;top:${(y/height*100).toFixed(3)}%;--pin-x:${dx}px;--pin-y:${dy}px">${leader}<a class="guide-place-number" href="#${destination}" aria-label="${esc(place.name)}">${number}</a></span>`);
      return `<li><a href="#${destination}"><span class="guide-place-number" aria-hidden="true">${number}</span>${esc(place.name)}</a></li>`;
    }).join('');
    return `<div class="guide-place-group ${group.tone}"><h4>${esc(group.heading)}</h4><ul>${links}</ul></div>`;
  }).join('');
  const scale=guideMapScale(map);
  const links=config.links.map(link=>`<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`).join('');
  const html=`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">${esc(config.title)}</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain"><img src="../guide-terrain/${esc(map.id)}.webp" width="1200" height="${height}" alt="Modern shaded relief of ${esc(id==='mesa-verde'?'Mesa Verde':'the Hovenweep area')}" fetchpriority="high">${markers.join('')}<span class="guide-place-north" aria-label="North">↑ N</span><span class="guide-place-scale" style="--scale-width:${(scale.pixels/12).toFixed(2)}%" aria-label="Approximate scale ${esc(scale.label)}">${esc(scale.label)}</span></div>
      <figcaption>${esc(config.caption)} <a href="../guide-terrain/sources.json">Terrain sources</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3>${groups}<h3>Maps and views</h3><ul class="guide-place-extra">${links}</ul></nav>
    </div>
  </section>`;
  return {html,rowIds};
}

export const siteMapOpeningCSS=`
.guide-place-opening{margin:1.5rem 0 2rem}
.guide-place-opening>h2{margin:0 0 .75rem}
.guide-place-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(245px,26%);align-items:start;gap:1.35rem}
.guide-place-layout figure{min-width:0;margin:0}
.guide-place-terrain{position:relative;isolation:isolate;border:1px solid #8e99a0;border-radius:8px;background:#e9dfc7}
.guide-place-terrain img{display:block;width:100%;height:auto;border-radius:inherit}
.guide-place-layout figcaption{margin:.65rem 0;font-size:.9rem;color:#394c49}
.guide-place-position{position:absolute;z-index:2}
.guide-place-position:focus-within{z-index:4}
.guide-place-position i{position:absolute;left:0;top:0;height:2px;background:#233a35;transform-origin:0 50%}
.guide-place-position:has(i)::before{content:"";position:absolute;width:7px;height:7px;left:-3px;top:-3px;border-radius:50%;background:#233a35;box-shadow:0 0 0 1px white}
.guide-place-position a{position:absolute;left:var(--pin-x);top:var(--pin-y);transform:translate(-50%,-50%)}
.guide-place-number{display:inline-grid;place-items:center;width:2.05rem;height:2.05rem;border-radius:50%;border:2px solid #fff;background:var(--pin-color,#245b4a);color:#fff!important;font:700 .95rem/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 1px 3px #233a3559}
.guide-place-position a:hover,.guide-place-position a:focus-visible{outline:2px solid #152720;outline-offset:2px}
.guide-place-layout .rust{--pin-color:#834c2e}.guide-place-layout .blue{--pin-color:#365f79}
.guide-place-north,.guide-place-scale{position:absolute;background:#f8faf6ed;color:#182c27;border-radius:4px;font-weight:700;font-size:.82rem}
.guide-place-north{top:.6rem;right:.6rem;padding:.2rem .5rem}
.guide-place-scale{bottom:.6rem;left:.6rem;width:var(--scale-width);text-align:center;border-top:2px solid #182c27}
.guide-place-key{padding:.85rem 1rem;border:1px solid #b7c8ba;border-radius:8px;background:#f2f6f3}
.guide-place-key h3{margin:0 0 .35rem}
.guide-place-key h4{font-size:.93rem;margin:.5rem 0 .2rem}
.guide-place-key ul{list-style:none;padding:0;margin:0 0 .45rem}
.guide-place-key li{margin:.28rem 0}
.guide-place-key li a{display:inline-flex;align-items:center;gap:.55rem;line-height:1.25}
.guide-place-key .guide-place-number{width:1.46rem;height:1.46rem;flex:none;font-size:.74rem;border-width:0}
.guide-place-key .guide-place-extra li{margin:.5rem 0}
tr.guide-place-target{scroll-margin-top:9rem}
tr.guide-place-target:target>*{background:#e2eedb}
@media(max-width:760px){.guide-place-layout{grid-template-columns:1fr;gap:.7rem}.guide-place-position a{width:1.75rem;height:1.75rem;font-size:.8rem}.guide-place-key{margin-top:.15rem}}
`;

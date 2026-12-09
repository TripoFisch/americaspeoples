import {guideImagePath,htmlEscape as esc,safeSourceURL,type GuideMedia} from './guide-enrichment';

const plans = {
  'nan-madol': {
    mediaId:'nan-madol-islet-plan',
    title:'Islets, seawalls and royal tombs',
    places:[
      {label:'Pahnkedira · chiefly residence',x:23,y:47,href:'#section-2'},
      {label:'Pahnwi · southern seawall',x:9.7,y:80.8,href:'#section-1'},
      {label:'Peinkitel · chiefly and ceremonial use',x:44,y:31,href:'#section-2'},
      {label:'Dau · dated excavated layers',x:74.1,y:53.6,href:'#section-2'},
      {label:'Kohnderek · charcoal samples',x:80.0,y:42.0,href:'#section-2'},
      {label:'Nandowas · enclosure and vault',x:78.7,y:61.8,href:'#section-0'},
    ],
    links:[
      {label:'Enlarge the research plan',href:'guide-media/nan-madol-islet-plan.jpg'},
      {label:'World Heritage maps',href:'https://whc.unesco.org/en/list/1503/maps/'},
      {label:'Aerial photograph and outer wall',href:'#historical-narrative'},
      {label:'Pohnpei’s history and continuing authority',href:'#section-3'},
    ],
  },

  wari: {
    mediaId: 'wari-moquegua-map',
    title: 'Wari places in the Moquegua Valley',
    crop: [41,15,96,46],
    places: [
      {label:'Cerro Mejía households',x:55.0,y:21.4,href:'#section-1'},
      {label:'Cerro Baúl summit',x:75.5,y:35.9,href:'#section-2'},
      {label:'Upper-valley terraces',x:75.8,y:21.5,href:'#section-0'},
      {label:'Chen Chen and the middle valley',x:52.2,y:36.2,href:'#section-0'},
    ],
    links: [
      {label:'Open the full Moquegua survey map',href:'guide-media/wari-moquegua-map.png'},
      {label:'Measured house plan of Cerro Mejía',href:'#historical-narrative'},
      {label:'Published Cerro Baúl brewery and summit plans ↗',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC1297684/'},
      {label:'The unfinished Cerro Petroglifo project',href:'#section-3'},
    ],
  },
  moche: {
    mediaId: 'moche-site-plan',
    title: 'From Huaca del Sol to Cerro Blanco',
    places: [
      {label:'Huaca del Sol and the southern terrace',x:12.5,y:65,href:'#section-2'},
      {label:'Urban zone and Compound 9',x:53.7,y:78.5,href:'#section-1'},
      {label:'Uhle Platform',x:70.8,y:70.5,href:'#section-0'},
      {label:'Old Temple of Huaca de la Luna',x:80.1,y:43.2,href:'#section-0'},
      {label:'New Temple of Huaca de la Luna',x:94.9,y:44.7,href:'#section-0'},
      {label:'Cerro Blanco hillside',x:93.5,y:29.3,href:'#section-3'},
    ],
    links: [
      {label:'Open the full-size excavation plan',href:'guide-media/moche-site-plan.png'},
      {label:'Photograph from the urban zone',href:'#historical-narrative'},
      {label:'Terrain around Huacas de Moche',href:'#terrain-maps'},
      {label:'Wari cities and connections ↗',href:'wari.html'},
    ],
  },
  'unalaska-village': {
    mediaId: 'iliuliuk-harbor-1875',
    title: 'Iliuliuk on the 1875 harbor chart',
    crop: [8,16,93,82],
    places: [
      {label:'Church shown on the survey',x:64.1,y:63.5,href:'#section-2'},
      {label:'Shoreline buildings',x:60.8,y:58,href:'#section-0'},
      {label:'Expedition Island',x:39.3,y:55.3,href:'#section-0'},
      {label:'Amaknak survey station',x:62.4,y:46.8,href:'#section-3'},
    ],
    links: [
      {label:'Full chart and reading notes',href:'#village-plans'},
      {label:'Reese Bay longhouse',href:'#section-1'},
      {label:'Amaknak Bridge excavations ↗',href:'amaknak-bridge.html'},
      {label:'Measured drawings of the standing church ↗',href:'https://www.loc.gov/item/ak0101/'},
    ],
  },
  'pueblo-bonito': {
    mediaId: 'pueblo-bonito-nps-plan',
    title: 'Rooms, kivas and courtyards',
    places: [
      {label:'Old Bonito',x:40.5,y:8.1,href:'#section-0'},
      {label:'Room 33',x:31.1,y:17.5,href:'#section-1'},
      {label:'West Court',x:30.8,y:49.5,href:'#section-0'},
      {label:'East Court',x:58.8,y:56.5,href:'#section-0'},
    ],
    links: [
      {label:'Full-size plan',href:'guide-media/pueblo-bonito-nps-plan.png'},
      {label:'Detailed terrain maps',href:'#terrain-maps'},
      {label:'Chaco road surveys ↗',href:'chaco.html#roads'},
      {label:'Ornament making',href:'#section-2'},
    ],
  },
  casarabe: {
    mediaId: 'casarabe-causeways-plan',
    title: 'How causeways reach Landívar and Cotoca',
    places: [
      {label:'Landívar (left)',x:32.1,y:52.5,href:'#landivar'},
      {label:'Cotoca (right)',x:82.6,y:52.3,href:'#cotoca'},
    ],
    rowIds: [['0-0','cotoca'],['0-1','landivar']],
    links: [
      {label:'Cotoca lidar and sections ↗',href:'https://www.nature.com/articles/s41586-022-04780-4/figures/2'},
      {label:'Original comparison ↗',href:'https://www.nature.com/articles/s41586-022-04780-4/figures/3'},
      {label:'Canals and farm ponds',href:'#section-1'},
      {label:'Settlement network',href:'#section-2'},
      {label:'Regional terrain map',href:'#terrain-maps'},
    ],
  },
} as const;

export function sitePlanOpeningMediaId(id:string):string|undefined {
  return plans[id as keyof typeof plans]?.mediaId;
}

export function sitePlanOpening(id:string,media:GuideMedia):{html:string;rowIds:Map<string,string>}|null {
  const plan=plans[id as keyof typeof plans];
  if(!plan)return null;
  const image=media.images.find(image=>image.id===plan.mediaId&&image.role==='site-plan'&&image.guideIds.includes(id));
  if(!image)throw Error('Opening plan image missing for '+id);
  const [left,top,right,bottom]='crop' in plan?plan.crop:[0,0,100,100];
  const width=right-left,height=bottom-top;
  const frame='crop' in plan?` style="overflow:hidden;aspect-ratio:${image.width*width}/${image.height*height}"`:'';
  const imageStyle='crop' in plan?` style="position:absolute;width:${10000/width}%;max-width:none;left:${-100*left/width}%;top:${-100*top/height}%"`:'';
  const markers=plan.places.map(({label,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${100*(x-left)/width}%;top:${100*(y-top)/height}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${esc(href)}" aria-label="${esc(label)}">${index+1}</a></span>`).join('');
  const key=plan.places.map(({label,href},index)=>
    `<li><a href="${esc(href)}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${esc(label)}</a></li>`).join('');
  const links=plan.links.map(({label,href})=>`<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('');
  const html=`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">${esc(plan.title)}</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain"${frame}>
        <img src="${guideImagePath(image)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" fetchpriority="high"${imageStyle}>${markers}
      </div><figcaption>${esc(image.caption)} <a href="${safeSourceURL(image.sourcePage)}">${esc(image.creator)} survey ↗</a> · <a href="${safeSourceURL(image.licenseUrl)}">${esc(image.license)}</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">${links}</ul>
      </nav>
    </div>
  </section>`;
  return {html,rowIds:'rowIds' in plan?new Map<string,string>(plan.rowIds):new Map()};
}

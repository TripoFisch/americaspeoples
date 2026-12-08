import {guideImagePath,htmlEscape as esc,safeSourceURL,type GuideMedia} from './guide-enrichment';

const plans = {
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
  const markers=plan.places.map(({label,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x}%;top:${y}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${esc(href)}" aria-label="${esc(label)}">${index+1}</a></span>`).join('');
  const key=plan.places.map(({label,href},index)=>
    `<li><a href="${esc(href)}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${esc(label)}</a></li>`).join('');
  const links=plan.links.map(({label,href})=>`<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('');
  const html=`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">${esc(plan.title)}</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <img src="${guideImagePath(image)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" fetchpriority="high">${markers}
      </div><figcaption>${esc(image.caption)} <a href="${safeSourceURL(image.sourcePage)}">${esc(image.creator)} survey ↗</a> · <a href="${safeSourceURL(image.licenseUrl)}">${esc(image.license)}</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">${links}</ul>
      </nav>
    </div>
  </section>`;
  return {html,rowIds:'rowIds' in plan?new Map<string,string>(plan.rowIds):new Map()};
}

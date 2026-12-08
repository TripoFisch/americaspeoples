import {readFile,copyFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {esc} from '../src/dom';
import {mapViewerStart} from '../src/guide-map-viewer';

export interface ReferenceMap {id:string;guideIds:string[];title:string;scope:string;chronologicalScope:string;alt:string;file:string;pixels:number[];sha256:string;sourceUrl:string;originalAssetUrl:string;credit:string;rights:string;rightsUrl?:string;processing:string}
interface MapLink {guideIds:string[];title:string;sourceUrl:string;scope:string;credit:string;locator?:string;rights:string}
export interface GuideReferenceMaps {assets:ReferenceMap[];linkedReferences:MapLink[]}
const safe=(url:string)=>{if(!/^https:\/\/[^\s]+$/.test(url))throw Error('Unsafe map source URL');return esc(url);};
export async function copyReferenceMaps(manifest:GuideReferenceMaps){
 await mkdir('sites/maps',{recursive:true});
 for(const m of manifest.assets){
  if(!/^[a-z0-9-]+\.webp$/.test(m.file)||!m.pixels.every(Number.isFinite))throw Error('Invalid reference map '+m.id);
  const bytes=await readFile('data/guide-maps/'+m.file);
  if(createHash('sha256').update(bytes).digest('hex')!==m.sha256)throw Error('Reference map hash mismatch '+m.id);
  await copyFile('data/guide-maps/'+m.file,'sites/maps/'+m.file);
 }
 await copyFile('data/guide-maps/manifest.json','sites/maps/manifest.json');
}
const chacoSheetChoices = [
 {id:'chaco-ancient-roads-san-juan-basin', label:'Regional survey', description:'Great houses and reported road traces across the San Juan Basin.'},
 {id:'chaco-great-north-road-survey', label:'Great North Road', description:'The corridor from east of Pueblo Alto to Kutz Canyon.'},
 {id:'chaco-south-road-survey', label:'South Road', description:'The corridor from South Gap toward the Red Mesa Valley.'},
];

export function hasChacoRoadSheets(id:string):boolean {
 return id==='chaco'||id==='chaco-culture';
}

function referenceSheetHTML(map:ReferenceMap,collapsed:boolean,chaco:boolean):string {
 const size=map.pixels.map(n=>n.toLocaleString()).join(' × ');
 const figure=`<figure class="source-map" id="map-${esc(map.id)}"><h3>${esc(map.title)}</h3><p>${esc(map.scope)}</p>${mapViewerStart(map.title)}<img src="maps/${esc(map.file)}" width="${map.pixels[0]}" height="${map.pixels[1]}" alt="${esc(map.alt)}" loading="lazy" decoding="async"></div></div><figcaption>${esc(map.chronologicalScope)} ${esc(map.processing)}<br>${esc(map.credit)} · ${esc(map.rights)}<span class="source-map-links"><a href="maps/${esc(map.file)}" target="_blank" rel="noopener">Open ${size} map</a><a href="${safe(map.sourceUrl)}" target="_blank" rel="noopener">Original map and legend</a>${map.rightsUrl?`<a href="${safe(map.rightsUrl)}">Rights and provenance</a>`:''}</span></figcaption></figure>`;
 const label=chaco?esc(map.title):`${esc(map.title)} · ${size}`;
 return collapsed?`<details><summary>${label}</summary>${figure}</details>`:figure;
}

export function referenceMapsHTML(id:string,manifest:GuideReferenceMaps):string{
 const maps=manifest.assets.filter(m=>m.guideIds.includes(id));
 const links=manifest.linkedReferences.filter(m=>m.guideIds.includes(id));
 if(!maps.length&&!links.length)return '';
 const chaco=hasChacoRoadSheets(id);
 if(chaco && chacoSheetChoices.some(choice=>!maps.some(map=>map.id===choice.id))){
  throw Error('Missing a primary Chaco road survey sheet for '+id);
 }
 const ordered=chaco
  ? [...chacoSheetChoices.map(choice=>maps.find(map=>map.id===choice.id)!),...maps.filter(map=>!chacoSheetChoices.some(choice=>choice.id===map.id))]
  : maps;
 const extraLinks=links.length
  ? `<details><summary>More official maps and reference sheets</summary><ul>${links.map(m=>`<li><a href="${safe(m.sourceUrl)}" target="_blank" rel="noopener">${esc(m.title)}</a>${m.locator?' · '+esc(m.locator):''}<p>${esc(m.scope)} ${esc(m.credit)}</p></li>`).join('')}</ul></details>`
  : '';
 if(chaco){
  const choices=`<nav class="road-sheet-nav" aria-label="Chaco road survey sheets">${chacoSheetChoices.map(choice=>`<a href="#map-${choice.id}"><strong>${choice.label}</strong><span>${choice.description}</span></a>`).join('')}</nav>`;
  const key=`<aside class="road-sheet-key" aria-labelledby="road-sheet-key-heading"><h4 id="road-sheet-key-heading">Reading the survey sheets</h4><ul><li><strong>Road traces</strong> mark features recorded or interpreted by the survey teams.</li><li><strong>Tentative alignments</strong> indicate lower confidence. Each sheet has its own legend.</li><li><strong>Gaps</strong> leave continuity unresolved.</li></ul></aside>`;
  const [primary,...otherSheets]=ordered;
  return `<section id="area-reference-maps"><div class="road-survey-layout"><div class="road-survey-sidebar"><h3>Road survey sheets</h3>${choices}${key}</div>${referenceSheetHTML(primary,false,true)}</div>${otherSheets.map(map=>referenceSheetHTML(map,true,true)).join('')}${extraLinks}</section>`;
 }
 return `<section id="area-reference-maps"><h2>Maps of the wider area</h2><p>Open a whole sheet, zoom into its details, or inspect the original. These maps retain their own dates, legends and geographic scope.</p>${ordered.map((map,index)=>referenceSheetHTML(map,index>0,false)).join('')}${extraLinks}</section>`;
}

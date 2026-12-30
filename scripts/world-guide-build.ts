import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {geoMercator,geoPath,type GeoPermissibleObjects} from 'd3-geo';
import {worldMapLayout,type WorldGuide} from '../src/world-guide-model';
import {mapViewerStart} from '../src/guide-map-viewer';
import {esc} from '../src/dom';
import {readWorldGuides} from './world-guide-data';
import {worldVoyagesHTML,type AtlasVoyageLink} from './world-voyage-links';
import type {Voyage} from '../src/voyages';
import {copyWritingAssets,writingCollectionHTML,writingCollectionCSS,writingFeatureHTML} from './writing-collection';
import {copyWorldGuideMedia,worldGuideMediaHTML,worldGuideMediaCSS,worldGuideMediaFigure} from './world-guide-media';
import {copyRockArtGalleryAssets,rockArtGalleryHTML,rockArtGalleryCSS} from './rock-art-gallery';
import {mergeWorldShards} from './world-build';
import {earlyToolMakersHTML} from './early-tool-makers';
import {guideConnectionsHTML,type GuideTarget} from './guide-connections';
import {topics} from '../src/topic-dives';
import {buildSpeciesPages,humanFamilyTreeCSS,humanFamilyOverviewCSS,loadSpeciesMedia,renderHumanFamilyOverview,renderHumanFamilyTreeSection} from './human-family-tree';
import {APP_ORIGIN,truncateDescription,type GuideSeoOptions} from './seo';
import {angkorPrecinctCSS,angkorPrecinctHTML} from './angkor-precinct';

type Terrain={id:string;bounds:number[];file:string;sha256:string;pixels:number[];sampleSpacingMeters:number;contourIntervalMeters:number};
const atlasNames={americas:'Americas',pacific:'Australia & Pacific',africa:'Africa & Middle East',europe:'Europe & Mediterranean','asia-pacific':'Asia'};
const atlasHashes={americas:'#movie',pacific:'#atlas/pacific',africa:'#atlas/africa',europe:'#atlas/europe','asia-pacific':'#atlas/asia-pacific'} as const;
function guideYearBounds(g:WorldGuide):{from:number;to:number}|null{
 if(g.exploreBounds)return g.exploreBounds;
 const years:number[]=[];
 const parseText=(raw:string)=>{
  const dates=/(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:[-–—]|\bto\b)\s*(\d+(?:,\d{3})*(?:\.\d+)?))?\s*(million\s+years?\s+ago|thousand\s+years?\s+ago|Ma|ka|kya|BCE|CE)\b/gi;
  for(const [,start,end,unit] of raw.matchAll(dates)){
   const lower=unit.toLowerCase();
   for(const value of end?[start,end]:[start]){
    const number=Number(value.replaceAll(',',''));
    if(lower==='bce')years.push(-number);
    else if(lower==='ce')years.push(number);
    else years.push(Math.round(1950-number*(lower==='ma'||lower.startsWith('million')?1_000_000:1000)));
   }
  }
 };
 for(const p of g.map.points)parseText(p.date);
 if(!years.length)parseText(g.title+' '+g.scope);
 const clamped=years.filter(Number.isFinite).map(y=>Math.max(-7238050,Math.min(1900,y)));
 if(!clamped.length)return null;
 return {from:Math.min(...clamped),to:Math.max(...clamped)};
}
const sourceLinks=(urls:string[],g:WorldGuide)=>`<span class="world-citations">${urls.map(u=>`<a href="${esc(u)}">[${g.sources.findIndex(s=>s.url===u)+1}]</a>`).join(' ')}</span>`;

const guideEmphasis=(value:string)=>value.split(/\*\*([^*\n]+)\*\*/).map((part,i)=>i%2?`<strong>${esc(part)}</strong>`:esc(part)).join('');
type GuideChapter={href:string;label:string};
function chapterMenu(chapters:GuideChapter[],scope:string,play:string){
 const links=(items:GuideChapter[])=>items.map(({href,label})=>`<li><a href="#${href}">${esc(label)}</a></li>`).join('');
 const shown=chapters.length>6?[...chapters.slice(0,5),chapters[chapters.length-1]]:chapters;
 return `<aside class="world-guide-sidebar"><nav aria-label="Page sections"><h2>On this page</h2><ul>${links(shown)}</ul>${chapters.length>6?`<details><summary>More sections</summary><ul>${links(chapters.slice(5,-1))}</ul></details>`:''}</nav>${play}<details class="world-guide-scope"><summary>Scope of this guide</summary><p>${esc(scope)}</p></details></aside>`;
}
const oldestToolSites = [
 ["world-dikika-tools", "Dikika, Ethiopia", "Older than about 3.39 Ma in the original model", "Proposed butchery marks. Other researchers suggest trampling or animal damage."],
 ["world-lomekwi", "Lomekwi 3, Kenya", "About 3.3 Ma", "Worked stone. The context of some pieces is debated."],
 ["world-nyayanga", "Nyayanga, Kenya", "About 2.9 Ma within 3.03–2.58 Ma", "Oldowan tools and modified bone. The toolmaker is unknown."],
 ["world-namorotukunan", "Namorotukunan, Kenya", "About 2.75, 2.58 and 2.44 Ma", "Tools from three separate deposits."],
 ["world-masol", "Masol, India", "Proposed age older than about 2.6 Ma", "The association of the reported stones, bone marks and dated deposits is disputed."],
 ["world-bokol-dora", "Bokol Dora 1, Ethiopia", "About 2.61–2.58 Ma", "Excavated Oldowan tools from a dated deposit."],
 ["world-gona", "Gona, Ethiopia", "Earliest assemblages about 2.6 Ma", "Stone tools at East Gona and separate bone and tool contexts farther south."],
 ["world-bouri-hata", "Bouri, Ethiopia", "About 2.5 Ma", "Marked bones and separate hominin fossils. How the marks formed remains debated."],
 ["world-longgupo", "Longgupo, China", "Faunal estimates about 2.5–2.0 Ma", "The identification of the jaw and whether the stones are tools are both disputed."],
 ["world-ain-boucherit", "Aïn Boucherit, Algeria", "About 2.44 and 1.92 Ma", "Stone tools and modified bones from two layers."],
] as const;
function oldestToolSitesHTML(guides:WorldGuide[]){
 const rows=oldestToolSites.map(([id,site,age,evidence])=>{
  if(!guides.some(guide=>guide.id===id))throw Error("Missing oldest-site guide "+id);
  return `<tr><th scope="row"><a href="${esc(id)}.html">${esc(site)}</a></th><td>${esc(age)}</td><td>${esc(evidence)}</td></tr>`;
 }).join("");
 return `<section id="oldest-tool-sites"><h2>Ten of the oldest tool and tool-mark sites</h2><p>Published ages overlap. Each site complex appears once. Ma means million years ago. The individual guides show what was dated, where the material was found and which interpretations are disputed.</p><div class="table-scroll"><table><thead><tr><th scope="col">Site</th><th scope="col">Published age</th><th scope="col">Evidence</th></tr></thead><tbody>${rows}</tbody></table></div><p>The <a href="world-laetoli.html">Laetoli footprint trails</a> preserve another kind of evidence, dated to about 3.66 million years ago.</p></section>`;
}
export function worldGuideHTML(g:WorldGuide,guides:WorldGuide[],land:GeoPermissibleObjects,terrain?:Terrain,voyagesHTML='',rivers?:GeoPermissibleObjects,writingHTML='',mediaHTML='',galleryHTML='',familyTreeHTML='',featureHTML='',siteConnectionsHTML='',modelHTML=''):string{
 const precinct=g.id==='world-angkor-wat'?angkorPrecinctHTML(terrain):'';
 const layout=worldMapLayout(g),[w,,e,n]=layout.bounds;
 const north=Math.log(Math.tan(Math.PI/4+n*Math.PI/360));
 const scale=1200/((e-w)*Math.PI/180);
 const projection=geoMercator().rotate([-(w+e)/2,0]).scale(scale).translate([600,north*scale]).clipExtent([[0,0],[1200,layout.height]]);
 const path=geoPath(projection);
 const pins=g.map.points.map(p=>layout.project(p.coordinates));
 const labels:[number,number][]=[];
 for(const [i,[x,y]] of pins.entries()){
  const available=(lx:number,ly:number)=>
   labels.every(([a,b])=>Math.hypot(a-lx,b-ly)>=29)&&
   pins.every(([a,b],j)=>j===i||Math.hypot(a-lx,b-ly)>=17);
  let position:[number,number]|undefined;
  for(let step=0;step<500&&!position;step++){
   const radius=step?24+8*Math.sqrt(step):0,angle=step*2.4;
   const lx=Math.max(16,Math.min(1184,x+radius*Math.cos(angle)));
   const ly=Math.max(40,Math.min(layout.height-32,y+radius*Math.sin(angle)));
   if(available(lx,ly))position=[lx,ly];
  }
  // A crowded cluster can exhaust the local search. Check the rest of the map.
  for(let ly=40;!position&&ly<=layout.height-32;ly+=15){
   for(let lx=16;lx<=1184;lx+=15)if(available(lx,ly)){position=[lx,ly];break;}
  }
  if(!position)throw Error(g.id+': no space for the locality label '+g.map.points[i].id);
  labels.push(position);
 }
 const leaders=pins.map(([x,y],i)=>`<path d="M${x},${y}L${labels[i][0]},${labels[i][1]}" stroke="#173f4c" stroke-width="1.4"/>`).join('');
 const points=leaders+g.map.points.map((p,i)=>{
  const [x,y]=pins[i],[lx,ly]=labels[i];
  return `<a href="#find-${esc(p.id)}" aria-label="${i+1}. ${esc(p.label)}: ${esc(p.date)}"><circle cx="${x}" cy="${y}" r="3" fill="#173f4c"/><circle cx="${lx}" cy="${ly}" r="13" fill="#183f4c" stroke="#ffe0a0" stroke-width="2"/><text x="${lx}" y="${ly+4}" text-anchor="middle" fill="white" font-size="12" font-family="system-ui">${i+1}</text></a>`;
 }).join('');
 const grid=[0,.25,.5,.75,1].map(t=>{const x=1200*t,lon=w+(e-w)*t;return `<path d="M${x},0V${layout.height}" stroke="#31565f" opacity=".2"/><text x="${Math.min(1140,x+8)}" y="${layout.height-10}" font-size="14" fill="#173c49">${(lon>180?lon-360:lon).toFixed(2)}°</text>`;}).join('');
 const aliasesFor=(target:string)=>Object.entries(g.sectionAliases??{}).filter(([,destination])=>destination===target).map(([id])=>`<span id="${esc(id)}" class="world-guide-anchor" aria-hidden="true"></span>`).join('');
 const mapHeading=g.map.heading??'Map and dated finds';
 const congoMain=g.id==='world-congo-river'&&rivers&&'features' in rivers&&rivers.type==='FeatureCollection'?path({type:'FeatureCollection',features:rivers.features.filter(r=>r.properties?.name==='Congo'||r.properties?.name==='Lualaba')}):null;
 const map=`${aliasesFor('area-map')}<section id="area-map"><h2>${esc(mapHeading)}</h2><figure class="world-map">${mapViewerStart(g.title)}<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${layout.height}" role="img" aria-label="Numbered locality map of ${esc(g.title)}. Choose a numbered marker to read about it."><rect width="1200" height="${layout.height}" fill="#d8e7e9"/>${terrain?`<image href="../guide-terrain/${esc(terrain.file)}" width="1200" height="${layout.height}" preserveAspectRatio="none"/>`:''}<path d="${path(land)??''}" fill="${terrain?'none':'#d1ddc1'}" stroke="#50757b" stroke-width="1"/>${rivers?`<path d="${path(rivers)??''}" fill="none" stroke="#367b98" stroke-width="1.5"/>`:''}${congoMain?`<path d="${congoMain}" fill="none" stroke="#f0f9ff" stroke-width="7"/><path class="world-congo-main" d="${congoMain}" fill="none" stroke="#075683" stroke-width="4.5"/>`:''}${grid}<text x="20" y="30" fill="#173c49" font-size="18">N ↑</text>${points}</svg></div></div><figcaption>${esc(g.map.scope)} ${terrain?`<a href="../guide-terrain/${esc(terrain.file)}">Open relief image (${terrain.pixels.join(' × ')} px)</a> · <a href="../guide-terrain/sources.json">Map data</a> · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Tilezen</a> · `:''}<a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a>.</figcaption></figure><details class="map-findings-drawer"><summary>${g.map.points.length} mapped places</summary><ol class="world-findings">${g.map.points.map(p=>`<li id="find-${esc(p.id)}"><h3>${esc(p.label)}</h3><p class="find-date">${esc(p.date)}</p><p>${esc(p.description)} ${sourceLinks(p.sources,g)}</p><small class="find-coord">${p.coordinates[1].toFixed(2)}°, ${p.coordinates[0].toFixed(2)}°</small></li>`).join('')}</ol></details></section>`;
 const timelineStops: Record<string, [string, string, string][]> = {
  'world-england': [['Pleistocene','Footprints, flint and fire','reading-0'],['Bronze Age and Roman','Boats, roads and towns','reading-1'],['Early and later medieval','Ship burial and Domesday','reading-2'],['1215–1600','Charters and land','reading-3'],['1779–1900','Industry and protest','reading-4']],
  'world-faroe-islands-history': [['370–765 CE','Compare the early evidence','reading-1'],['Ninth century onward','Farms and medieval church','reading-2'],['1814–1852','The crown and the Løgting','reading-4'],['1840s–1856','Writing and open trade','reading-5']],
  'world-denmark': [['Late Ice Age','Slotseng and Tybrind Vig','reading-0'],['3400–380 BCE','Enclosures and burials','reading-1'],['700 CE onward','Ribe, Jelling and the Sound','reading-2'],['1801–1900','Censuses, rail and work','reading-3']],
  'world-finland': [['8800–8200 cal BCE','Saarenoja and Sujala','reading-0'],['5000 BCE–11th century CE','Shorelines, paintings and burials','reading-1'],['1280s–1809','Towns, trade and changing rule','reading-2'],['1777–1900','Tar, rail and mills','reading-3']],
  'world-greenland-history': [['From about 2400 BCE','Early Arctic camps','reading-0'],['Late tenth century onward','Norse farms in the southwest','reading-3'],['From about 1200 CE','Thule ancestors and Inuit continuity','reading-2'],['1721–1900','Colonial settlement and trade','reading-8']],
  'world-hadrians-wall': [['From about 122 CE','Building the frontier','reading-0'],['Roman frontier','Crossings and settlements','reading-1'],['Later Roman and post-Roman','The return south and Birdoswald','reading-3']],
  'world-iceland-history': [['Late ninth century','Reykjavík’s earliest wall','reading-0'],['From 930 CE','The assembly at Þingvellir','reading-2'],['1602–1787','Ports and the trade monopoly','reading-6'],['1783–1784','The Laki eruption','reading-7'],['1798–1900','Parliament and the constitution','reading-8']],
  'world-ireland-history': [['Earliest evidence','Cave bones and camps','reading-0'],['Neolithic and Bronze Age','Fields, tombs and mines','reading-1'],['Early medieval and Viking','Monasteries and ports','reading-2'],['1170s–1801','Lordship, plantation and union','reading-3'],['1834–1900','Rail, famine and migration','reading-4']],
  'world-kilmartin': [['Neolithic onward','Cairns and earlier burials','reading-0'],['Prehistoric carvings','Outcrops and burial slabs','reading-2'],['Iron Age','Where people lived','reading-3'],['Early medieval','Dunadd and Dál Riata','reading-4']],
 };
 const sectionStops: [string, string, string][] = [];
 g.sections.forEach((section, index) => {
  if (section.period) sectionStops.push([section.period, section.heading, `reading-${index}`]);
 });
 const stops = sectionStops.length ? sectionStops : timelineStops[g.id] ?? [];
 const chronology=stops.length?`<nav class="guide-period-links" aria-label="Jump to a period"><ol>${stops.map(([date,label,target])=>`<li><a href="#${target}"><span>${esc(date)}</span><strong>${esc(label)}</strong></a></li>`).join("")}</ol></nav>`:'';
 const foldCatalogue=g.id==="world-australopithecus-fossils";
 const sections=g.sections.map((section,i)=>`${aliasesFor('reading-'+i)}<section id="reading-${i}"><h2>${esc(section.heading)}</h2>${section.paragraphs.map(p=>`<p>${guideEmphasis(p.text)} ${sourceLinks(p.sources,g)}</p>`).join('')}${section.rows?.length?`${foldCatalogue?'<details><summary>Open the full specimen catalogue</summary>':''}<div class="table-scroll"><table><thead><tr>${section.columns!.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}<th scope="col">Sources</th></tr></thead><tbody>${section.rows.map(r=>`<tr>${r.cells.map((c,i)=>i?`<td>${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}<td>${sourceLinks(r.sources,g)}</td></tr>`).join('')}</tbody></table></div>${foldCatalogue?'</details>':''}`:''}</section>`).join('');
 const references=g.referenceMaps?.length?`<section id="reference-maps"><h2>Archaeological plans and wider reference maps</h2><p>Open the source maps for their original detail, legends and dates. Their coverage and reproduction terms belong to the issuing institution.</p>${g.referenceMaps.map(m=>`<article class="site-card"><h3><a href="${esc(m.url)}">${esc(m.title)} ↗</a></h3><p>${esc(m.description)}</p></article>`).join('')}</section>`:'';
 const studyId=({'world-genghis-khan':'genghis-khan','world-marco-polo':'marco-polo','world-silk-roads':'silk-roads','world-hannibal':'hannibal','world-ibn-fadlan':'ibn-fadlan','world-chinese-explorers':'chinese-explorers','world-ancient-shipwrecks':'ancient-shipwrecks','world-roman-empire':'roman-empire','world-pre-1ma-world':'pre-1ma-world','world-australopithecus-fossils':'australopithecus','world-neanderthal-fossils':'neanderthals','world-ibn-battuta':'ibn-battuta','world-indian-ocean-monsoon':'indian-ocean-monsoon','world-bantu-dispersal':'bantu-dispersal'} as Record<string,string>)[g.id];
 const bounds=guideYearBounds(g);
 const exploreHref=bounds?`../#explore?from=${bounds.from}&to=${bounds.to}&wrecks=0`:`../#explore?wrecks=0`;
 const primaryAtlas=g.atlasIds[0];
 const atlasHref=`../${atlasHashes[primaryAtlas]}`;
 const interactiveLinks=`<section class="atlas-crosslinks" aria-label="Explore in interactive views"><h2>Explore in the interactive atlas</h2><p><a class="crosslink-btn" href="${exploreHref}">${bounds?'Open this period in Explore':'Open the global map'} ↗</a> <a class="crosslink-btn" href="${atlasHref}">Open ${esc(atlasNames[primaryAtlas])} atlas ↗</a> <a class="crosslink-btn" href="../#physical">Climate, sea level &amp; ice-sheet context ↗</a></p></section>`;
 const related=g.relatedGuideIds?.map(id=>guides.find(item=>item.id===id)!).filter(Boolean)??[];
 const egyptianWriting=g.id==="world-egyptian-writing"&&Boolean(writingHTML);
 const rosettaReading=g.id==='world-rosetta-stone'&&Boolean(writingHTML);
 const galleryAfterReading=g.id==="world-africa-middle-east-art-habitations";
 const voyageDirectory=g.id==="world-voyages-africa"&&Boolean(voyagesHTML);
 const voyageChapter={href:"connected-voyages",label:"Browse the 15 voyages"};
 const earlySiteIndex=g.id==="world-earliest-activity"?oldestToolSitesHTML(guides):"";
 const earlyTechnology=g.id==='world-early-technology';
 const chapters:GuideChapter[]=[
  ...(familyTreeHTML?[{href:'family-tree',label:'Branching family tree'},{href:'species-directory',label:'All 28 species'}]:[]),
  ...(g.id==='world-everyday-writing'&&writingHTML?[{href:'everyday-texts',label:'Browse originals and translations'}]:[]),
  ...(rosettaReading?[{href:'everyday-texts',label:'Read the decree in English'}]:[]),
  ...(earlyTechnology?[{href:'reading-0',label:'Read the first tool marks'},{href:'tool-maker-comparisons',label:'Compare the fossil faces'}]:[]),
  {href:'area-map',label:mapHeading},
  ...(precinct?[{href:'angkor-precinct',label:'Angkor Wat precinct'}]:[]),
  ...(modelHTML?[{href:'model-3d',label:'Angkor Wat precinct in 3D'}]:[]),
  ...(voyageDirectory?[voyageChapter]:[]),
  ...(earlySiteIndex?[{href:"oldest-tool-sites",label:"Ten oldest tool and tool-mark sites"}]:[]),
  ...(egyptianWriting?[{href:"everyday-texts",label:"Originals and translations"}]:[]),
  ...(galleryHTML?[{href:'rock-art-gallery',label:'Specimen archive'}]:[]),
  ...g.sections.flatMap((section,i)=>earlyTechnology&&i===0?[]:[{href:'reading-'+i,label:section.heading}]),
  ...(mediaHTML?[{href:'guide-media',label:'Landscape and objects'}]:[]),
  ...(writingHTML&&!egyptianWriting&&!rosettaReading&&g.id!=='world-everyday-writing'?[{href:'everyday-texts',label:'Originals and translations'}]:[]),
  ...(siteConnectionsHTML?[{href:'related-dives',label:'Related places and movies'}]:[]),
  ...(references?[{href:'reference-maps',label:'Reference maps'}]:[]),
  ...(voyagesHTML&&!voyageDirectory?[{href:'connected-voyages',label:'Connected voyages'}]:[]),
  {href:'sources',label:'Sources'},
 ];
 const play=studyId?`<a class="world-study-play" href="../#study/${studyId}">Play the dated map →</a>`:familyTreeHTML?'<a class="world-study-play" href="../#origins">Play the human-family map →</a>':'';
 const primaryWriting=g.id==='world-everyday-writing'||rosettaReading?writingHTML:'';
 const openingAction=g.id==='world-animal-domestication'?'<a class="world-study-play" href="world-farming-origins.html">Compare how farming began →</a>':g.id==='world-farming-origins'?'<a class="world-study-play" href="world-maize-four-corners.html">Follow maize into the Four Corners →</a>':g.id==='world-maize-four-corners'?'<a class="world-study-play" href="../#topic/maize">Play the dated maize evidence →</a>':earlyTechnology?'<a class="world-study-play" href="world-early-watercraft.html">Follow the first water crossings →</a>':g.id==='world-early-watercraft'?'<a class="world-study-play" href="world-early-technology.html">Follow tools from stone to iron →</a>':egyptianWriting?'<a class="world-study-play" href="#everyday-texts">Read the original texts →</a>':earlySiteIndex?'<a class="world-study-play" href="#oldest-tool-sites">Compare the ten oldest sites →</a>':voyageDirectory?'<a class="world-study-play" href="#connected-voyages">Browse dated voyages →</a>':g.id==='world-americas-trade-before-100ce'?'<a class="world-study-play" href="../#topic/trade">Explore exchange routes →</a>':
  g.id==='world-north-america-rock-art'&&galleryHTML?'<a class="world-study-play" href="#rock-art-gallery">Open the specimen archive →</a>':
  g.id==='world-andean-summit-children'?'<a class="world-study-play" href="#reading-13">Compare six mountain sites →</a>':
  g.id==='world-dikika-tools'?'<a class="world-study-play" href="#reading-2">Read the cut-mark debate →</a>':
  g.id==='world-lomekwi'?'<a class="world-study-play" href="#reading-4">Read the excavation debate →</a>':
  g.id==='world-nyayanga'?'<a class="world-study-play" href="#reading-3">Follow the stone to its source →</a>':
  g.id==='world-namorotukunan'?'<a class="world-study-play" href="#reading-0">Compare the three excavation layers →</a>':
  g.id==='world-masol'?'<a class="world-study-play" href="#reading-2">Read the evidence and the dispute →</a>':
  g.id==='world-bokol-dora'?'<a class="world-study-play" href="#reading-2">Read the published dating debate →</a>':
  g.id==='world-gona'?'<a class="world-study-play" href="#reading-0">Compare the excavations →</a>':
  g.id==='world-bouri-hata'?'<a class="world-study-play" href="#reading-1">Compare the bone-mark interpretations →</a>':
  g.id==='world-longgupo'?'<a class="world-study-play" href="#reading-2">Compare the teeth, tools and dating →</a>':
  g.id==='world-ain-boucherit'?'<a class="world-study-play" href="#reading-0">Compare the two dated layers →</a>':play;
 const relatedHTML=related.length?`<section><h2>Continue exploring</h2><ul>${related.map(r=>`<li><a href="${r.id}.html">${esc(r.title)}</a> — ${esc(r.description)}</li>`).join('')}</ul></section>`:'';
 const crumbLabel=g.atlasIds.length>=3?'Global':g.atlasIds.map(a=>atlasNames[a]).join(' · ');
 return `<p class="guide-crumb"><a href="../#dives">Deep Dives</a> / <span>${esc(crumbLabel)}</span></p><h1>${esc(g.title)}</h1><p class="lead">${esc(g.intro)}</p>
${chronology}
 <div class="world-guide-opening">${chapterMenu(chapters,g.scope,openingAction)}<div class="world-guide-visual">${featureHTML||map}</div></div>
${precinct}${modelHTML}${voyageDirectory?voyagesHTML:''}${earlySiteIndex}${primaryWriting}${familyTreeHTML}${featureHTML?map:''}${galleryAfterReading?"":mediaHTML+galleryHTML}
 <div class="world-guide-reading">${sections}</div>${galleryAfterReading?mediaHTML+galleryHTML:""}${references}${voyageDirectory?'':voyagesHTML}${primaryWriting?'':writingHTML}${interactiveLinks}${siteConnectionsHTML}${relatedHTML}
 <section id="sources"><h2>Sources</h2><ol>${g.sources.map((s,i)=>`<li id="source-${i+1}"><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('')}</ol></section>`;
}

export const worldGuideCSS=`.world-study-play{display:inline-block;padding:12px 18px;border:2px solid #244D26;background:#569E56;color:#10171A!important;border-radius:6px;font-weight:700;text-decoration:none}.world-study-play:hover{background:#72B273}.atlas-crosslinks{margin:1.75rem 0;padding:1rem 1.25rem;background:#DCEBDD;border:1px solid #72B273;border-radius:8px}.atlas-crosslinks h2{margin-top:0}.atlas-crosslinks p{display:flex;flex-wrap:wrap;gap:8px;margin:.5rem 0 0}.crosslink-btn{display:inline-flex;align-items:center;padding:6px 12px;border-radius:6px;background:#F2F6F8;border:1px solid #244D26;color:#10171A!important;font-size:.9rem;font-weight:700;text-decoration:none}.crosslink-btn:hover{background:#569E56}.world-map{margin:1.5rem 0}.world-map figcaption{font-size:.85rem;margin-top:.6rem;color:#525D64}.world-findings{padding-left:2rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:1rem 2.5rem}.world-findings li{padding:.8rem 1rem;background:#F2F6F8;border:1px solid #B4BEC4;border-bottom:3px solid #3B783D;scroll-margin-top:1rem}.world-findings h3{margin:.3rem 0;color:#10171A}.world-findings p{margin:.5rem 0}.find-date{font-weight:700;color:#A63108}.find-coord{display:block;font-size:.78rem;color:#525D64;margin-top:.35rem}.world-citations{font-size:.85rem}.world-citations a{white-space:nowrap;margin-right:.4rem}.voyage-stops{font-size:.9rem}.world-map svg a:focus-visible circle{stroke:#A63108;stroke-width:5}`;

const worldGuideOpeningCSS=`
.world-guide-opening{display:grid;grid-template-columns:minmax(0,2.25fr) minmax(230px,1fr);grid-template-areas:'visual chapters';gap:clamp(1rem,3vw,2.5rem);align-items:start;margin:1.8rem 0 2.4rem}
.world-guide-visual{grid-area:visual;min-width:0}
.guide-period-links ol{list-style:none;margin:1.15rem 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.55rem}
.guide-period-links a{display:grid;gap:.25rem;align-content:start;height:100%;padding:.6rem .75rem;border:1px solid #aebeb5;border-top:4px solid #3b783d;border-radius:7px;background:#f2f6f3;color:#173c49;text-decoration:none}
.guide-period-links a:hover,.guide-period-links a:focus-visible{background:#dcebdd;text-decoration:underline}
.guide-period-links span{color:#48595b;font-size:.83rem}
.world-guide-visual>section>h2{margin-top:0}
.world-guide-sidebar{grid-area:chapters;border:1px solid #aebeb5;border-radius:10px;padding:1.15rem 1.3rem;background:#f2f6f3;min-width:0}
.world-guide-sidebar h2{font-size:1.2rem;margin:0 0 .55rem}
.world-guide-sidebar ul{list-style:none;margin:0;padding:0}
.world-guide-sidebar nav li+li{border-top:1px solid #d3decf}
.world-guide-sidebar nav li a{display:block;padding:.47rem 0;font-weight:650;line-height:1.35}
.world-guide-sidebar details{margin:.55rem 0 0}
.world-guide-sidebar summary{cursor:pointer;font-weight:650}
.world-guide-scope p,.world-guide-sidebar details a{font-size:.9rem}
.world-guide-sidebar .world-study-play{margin-top:.8rem}
.world-guide-reading>section>p{max-width:75ch}
.world-guide-opening .world-map,.world-guide-feature figure,.world-writing-feature{margin:0}
.world-lucy-opening .world-media-plan{max-width:228px;margin-inline:auto}
.world-calanais-opening .world-media-plan{max-width:180px;margin-inline:auto}
.world-calanais-opening figcaption{max-width:62ch;margin-inline:auto}
.world-rosetta-opening .world-media-plan{max-width:405px;margin-inline:auto}
.world-rosetta-opening figcaption{max-width:62ch;margin-inline:auto}
.world-lucy-opening figcaption{max-width:62ch;margin:0.65rem auto 0}
.world-guide-opening .map-findings-drawer,.world-guide-opening .world-map figcaption{margin-top:.85rem}
.world-guide-opening .guide-map-viewport{max-height:480px}
.world-guide-opening .guide-map-viewer:not(:fullscreen) .guide-map-viewport{max-height:min(480px,65vh)}
.world-guide-anchor{display:block;scroll-margin-top:1rem}
.world-guide-feature img,.world-writing-feature img{display:block;width:100%;height:auto;max-height:435px;object-fit:contain;background:#edf1eb;border-radius:8px}
.world-guide-feature figcaption{margin-top:.65rem}
.world-writing-feature{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;gap:1rem;background:#f2f6f3;padding:1rem;border:1px solid #aebeb5;border-radius:10px}
.world-writing-feature h2{margin:0}
.world-writing-feature blockquote{margin:0;border-left:3px solid #3b783d;padding:.5rem .8rem;background:#e1ecdf}
@media(max-width:760px){.world-guide-opening{grid-template-columns:1fr;grid-template-areas:'chapters' 'visual';gap:1rem}.world-writing-feature{grid-template-columns:1fr}}
`;
function hajjRouteFigure(){
 const stops=[{name:"Mecca",detail:"Grand Mosque",x:126,y:127},{name:"Mina",detail:"Outward stop and return",x:348,y:156},{name:"Arafat",detail:"Day 9",x:733,y:236},{name:"Muzdalifah",detail:"Overnight stop",x:535,y:287}];
 return `<figure class="hajj-route" style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 396" role="img" aria-label="Hajj route diagram. Choose a stop to read about it." style="width:100%;height:auto;background:#f6edda;border:1px solid #bcaa87;border-radius:8px;font-family:system-ui,sans-serif"><defs><marker id="hajj-out" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z" fill="#165c54"/></marker><marker id="hajj-return" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z" fill="#8e4b2c"/></marker></defs><g fill="none" stroke="#dfd0b3" stroke-width="2" aria-hidden="true"><path d="M2 85Q85 33 170 53T332 58 530 79 708 60 858 54M3 103Q85 51 169 71T334 77 520 101 705 77 858 74M4 305Q125 262 225 313T423 326 623 349 859 317M4 319Q125 276 225 327T423 340 623 363 859 331"/></g><text x="28" y="35" font-size="21" font-weight="700" fill="#2b352d">The Hajj around Mecca</text><text x="828" y="34" font-size="14" text-anchor="end" fill="#3f5049">Schematic route</text><g fill="none" stroke="#165c54" stroke-width="4" marker-end="url(#hajj-out)"><path d="M145 127Q246 117 326 149"/><path d="M368 152Q563 129 714 224"/></g><g fill="none" stroke="#8e4b2c" stroke-width="4" stroke-dasharray="9 6" marker-end="url(#hajj-return)"><path d="M718 247Q653 294 557 289"/><path d="M516 277Q444 261 361 176"/><path d="M331 164Q219 183 144 139"/></g><g font-size="15" font-weight="650"><path d="M29 365H66" stroke="#165c54" stroke-width="4"/><text x="76" y="370" fill="#165c54">Toward Arafat</text><path d="M233 365H269" stroke="#8e4b2c" stroke-width="4" stroke-dasharray="9 6"/><text x="279" y="370" fill="#734226">Return via Muzdalifah and Mina</text></g>${stops.map(({name,detail,x,y},i)=>`<a href="#reading-${i}" aria-label="${name}, ${detail}"><circle cx="${x}" cy="${y}" r="18" fill="#154b47" stroke="#fff7e7" stroke-width="3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="700" fill="white">${i+1}</text><text x="${x}" y="${y+42}" text-anchor="middle" font-size="21" font-weight="700" fill="#263c35">${name}</text><text x="${x}" y="${y+62}" text-anchor="middle" font-size="15" fill="#44574c">${detail}</text></a>`).join("")}</svg><figcaption>Choose a stop to read about it. <a href="https://atlas.balady.gov.sa/en/mapping-hajj/">Explore the detailed Saudi municipal atlas</a>.</figcaption></figure>`;
}
const featureMediaIds:Partial<Record<string,string>>={
 'world-great-zimbabwe':'great-zimbabwe-core-survey',
 'world-hadar-oldowan':'hadar-makaamitalu-geology',
 'world-laetoli':'laetoli-field-map',
 'world-shungura':'omo-79-stratigraphy',
 'world-indian-ocean-monsoon':'maury-monsoon-chart',
 'world-early-technology':'media-nyayanga',
 'world-farming-origins':'taj-babeldaob-machu-viracocha',
 'world-animal-domestication':'laas-geel-cattle-alcove',
 'world-maize-four-corners':'hovenweep-canyon',
 'world-early-watercraft':'early-boat-hull-clues',
 'world-lucy':'lucy-skeleton-cast-paris',
 'world-rosetta-stone':'rosetta-stone-tablet',
 'world-calanais':'calanais-plan',
 'world-bantu-dispersal':'bantu-four-route-hypotheses',
 'world-roman-cities':'pont-du-gard-aqueduct',
 'world-roman-transformations':'theodosian-walls-constantinople',
};
export async function buildWorldGuides(shell:(title:string,body:string,up?:string,css?:string,activeNav?:string,seo?:GuideSeoOptions)=>string, connectionTargets:GuideTarget[], renderModel:(guideId:string)=>string){
 const guides=await readWorldGuides();
 const writing=await copyWritingAssets();
 const media=await copyWorldGuideMedia();
 const rockArt=await copyRockArtGalleryAssets(media);
 const land=JSON.parse(await readFile('data/land-detailed.geojson','utf8'));
 const overviewLand=JSON.parse(await readFile('data/land.geojson','utf8'));
 const rivers=JSON.parse(await readFile('data/world-guide-rivers.geojson','utf8'));
 const connections=JSON.parse(await readFile('data/atlas-voyage-links.json','utf8')) as {links:AtlasVoyageLink[]};
 const voyages=JSON.parse(await readFile('data/voyages.json','utf8')) as {voyages:Voyage[];sources:{id:string;title:string;url:string}[]};
 const terrain=JSON.parse(await readFile('data/guide-terrain/sources.json','utf8')) as {maps:Terrain[]};
 const shardNames=(await readdir('data/world')).filter(n=>n.endsWith('.json')).sort();
 const world=mergeWorldShards(await Promise.all(shardNames.map(async n=>JSON.parse(await readFile(`data/world/${n}`,'utf8')))));
 const speciesMedia=await loadSpeciesMedia();
 await mkdir('sites',{recursive:true});
 for(const guide of guides){
  // At this scale the relief supplies the local detail. Use a simplified
  // outline so these global overview maps stay usable on slower connections.
  const overviewMap=['world-early-technology','world-early-watercraft','world-farming-origins','world-maize-four-corners','world-animal-domestication'].includes(guide.id);
  const terrainId=guide.map.terrainId??guide.id;
  const map=terrain.maps.find(m=>m.id===terrainId),layout=worldMapLayout(guide);
  if(!map||map.bounds.some((v,i)=>Math.abs(v-layout.bounds[i])>1e-8))throw Error('Missing or stale world terrain '+guide.id);
  const bytes=await readFile('data/guide-terrain/'+map.file);
  if(createHash('sha256').update(bytes).digest('hex')!==map.sha256)throw Error('World terrain hash mismatch '+guide.id);
  const connectionsHTML=guide.voyageIds&&guide.atlasIds[0]!=='americas'?worldVoyagesHTML(guide.atlasIds[0],connections.links,voyages.voyages,voyages.sources,guide.voyageIds):'';
  const allTexts=guide.id==='world-everyday-writing';
  const pairs=allTexts?writing:writing.filter(e=>e.guideIds?.includes(guide.id));
  const rosettaHeading=guide.id==='world-rosetta-stone'?'The Memphis decree in English':undefined;
  const writingHTML=writingCollectionHTML(pairs,allTexts,rosettaHeading)+(pairs.length&&!allTexts?'<p><a href="world-everyday-writing.html#everyday-texts">Explore all original texts and translations →</a></p>':'');
  const galleryHTML=rockArtGalleryHTML(guide.id,rockArt,media,guide.id==='world-rock-art-in-toto');
  const familyTreeHTML=guide.id==='world-human-family'?renderHumanFamilyTreeSection(world,speciesMedia):'';
  const featuredImage=media.find(image=>image.id===featureMediaIds[guide.id]&&image.guideIds.includes(guide.id));
  const writingFeature=allTexts?writing.find(example=>example.id==='maya-fresh-cacao-cup'):guide.id==='world-egyptian-writing'?pairs.find(example=>example.id==='egypt-heqanakht-rations'):undefined;
  const feature=guide.id==="world-mecca"?hajjRouteFigure():familyTreeHTML?renderHumanFamilyOverview():writingFeature?writingFeatureHTML(writingFeature):featuredImage?`<div class="world-guide-feature${guide.id==="world-lucy"?" world-lucy-opening":guide.id==="world-calanais"?" world-calanais-opening":guide.id==="world-rosetta-stone"?" world-rosetta-opening":""}">${worldGuideMediaFigure(featuredImage,true,guide.id==='world-great-zimbabwe'?[
    {href:'#reading-0',label:'Hill Complex',x:42,y:46},
    {href:'#reading-1',label:'Great Enclosure',x:46,y:64},
    {href:'#reading-2',label:'Valley Enclosures',x:55,y:55},
  ]:guide.id==='world-calanais'?[
    {href:'#reading-1',label:'Northern avenue and rows',x:83,y:45},
    {href:'#reading-0',label:'Circle and chambered cairn',x:68,y:73},
  ]:guide.id==='world-rosetta-stone'?[
    {href:'#reading-1',label:'Hieroglyphs at the top',x:66,y:18},
    {href:'#reading-2',label:'Demotic in the middle',x:74,y:49},
    {href:'#reading-3',label:'Greek at the bottom',x:76,y:76},
  ]:guide.id==='world-bantu-dispersal'?[
    {href:'#reading-0',label:'A. Northern route',x:38,y:35},
    {href:'#reading-1',label:'B. Sangha crossing',x:87,y:35},
    {href:'#reading-2',label:'C. Atlantic coastal route',x:38,y:85},
    {href:'#reading-3',label:'D. Early forest crossing',x:87,y:85},
  ]:guide.id==='world-lucy'?[
    {href:'#reading-0',label:'Lower jaw and discovery',x:52,y:19},
    {href:'#reading-1',label:'Pelvis and walking',x:72,y:53},
  ]:guide.id==='world-indian-ocean-monsoon'?[
    {href:'#reading-0',label:'February winds',x:24,y:59},
    {href:'#reading-1',label:'August winds',x:72,y:59},
  ]:guide.id==='world-shungura'?[
    {href:'#reading-0',label:'Dating the ash layers',x:14,y:43},
    {href:'#reading-1',label:'The A43 artifact layer',x:79,y:84},
  ]:guide.id==='world-laetoli'?[
    {href:'#reading-0',label:'Site G, the classic trail',x:19,y:91},
    {href:'#reading-1',label:'Site S, the larger prints',x:8,y:80},
    {href:'#reading-2',label:'Site A, the cross-steps',x:31,y:67},
  ]:guide.id==='world-hadar-oldowan'?[
    {href:'#reading-0',label:'BKT-3 volcanic ash',x:86,y:42},
    {href:'#reading-1',label:'A.L. 666, the jaw and tools',x:86,y:49},
    {href:'#reading-2',label:'A.L. 894, the tool assemblage',x:86,y:57},
  ]:[])}</div>`:'';
  const excludedMediaId=familyTreeHTML?'media-human-family':featuredImage?.id;
  const toolMakers=guide.id==='world-early-technology'?earlyToolMakersHTML(speciesMedia):'';
  const flatMedia=guide.id==='world-africa-middle-east-art-habitations'?worldGuideMediaHTML(guide.id,media.filter(image=>image.id==='nefud-jebel-misma-engravings')):galleryHTML?'':worldGuideMediaHTML(guide.id,media,excludedMediaId);
  const siteConnections=connectionTargets.length?guideConnectionsHTML(guide.id,connectionTargets,topics):'';
  const crumbLabel=guide.atlasIds.length>=3?'Global':guide.atlasIds.map(a=>atlasNames[a]).join(' · ');
  const modelHTML=renderModel(guide.id).replace(/^[ \t]+$/gm,'');
  await writeFile(`sites/${guide.id}.html`,shell(guide.title,worldGuideHTML(guide,guides,overviewMap?overviewLand:land,map,connectionsHTML,overviewMap?undefined:rivers,writingHTML,toolMakers+flatMedia,galleryHTML,familyTreeHTML,feature,siteConnections,modelHTML),'../',worldGuideCSS+worldGuideOpeningCSS+worldGuideMediaCSS+(pairs.length?writingCollectionCSS:'')+(galleryHTML?rockArtGalleryCSS:'')+(familyTreeHTML?humanFamilyTreeCSS+humanFamilyOverviewCSS:'')+(guide.id==='world-angkor-wat'?angkorPrecinctCSS:''),'#dives',{
   path:`sites/${guide.id}.html`,
   description:truncateDescription(guide.description||guide.intro),
   ogType:'article',
   about:crumbLabel,
   breadcrumbs:[
    {name:'The Spread of Peoples',url:`${APP_ORIGIN}/`},
    {name:'Deep Dives',url:`${APP_ORIGIN}/sites/index.html`},
    {name:guide.title,url:`${APP_ORIGIN}/sites/${guide.id}.html`},
   ],
  }));
 }
 await buildSpeciesPages(shell,world,guides,land,speciesMedia,worldGuideCSS);
 return guides;
}

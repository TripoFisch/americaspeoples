import test from 'node:test';
import assert from 'node:assert/strict';
import {validateWorldGuides, worldMapLayout} from '../src/world-guide-model';
import {worldGuideHTML} from '../scripts/world-guide-build';
import {readWorldGuides} from '../scripts/world-guide-data';
import {validateAtlasVoyageLinks,worldVoyagesHTML} from '../scripts/world-voyage-links';
import {readFileSync} from 'node:fs';

const source='https://example.org/research';
const guide={id:'world-example',atlasIds:['africa'],category:'places',title:'Example',description:'A guide',intro:'An introduction',scope:'Guide only',map:{bounds:[30,10,32,12],scope:'Modern terrain',points:[{id:'find',label:'A find',coordinates:[31,11],date:'3.2 million years ago',description:'Approximate locality',sources:[source]}]},sections:[{heading:'Evidence',paragraphs:[{text:'A finding',sources:[source]}]}],sources:[{url:source,title:'Research'}]};

test('guide-only ages and maps do not need Americas timeline records',()=>{
 const [g]=validateWorldGuides([guide]);
 const map=worldMapLayout(g);
 assert.ok(map.height>=600&&map.height<=1200);
 assert.ok(map.project([31,11]).every(Number.isFinite));
 assert.equal(g.map.points[0].date,'3.2 million years ago');
});

test('Angkor Wat opens with mapped precinct footprints and the gallery circuit linked to 3D',async()=>{
 const guides=await readWorldGuides();
 const angkor=guides.find(g=>g.id==='world-angkor-wat');
 assert.ok(angkor);
 const html=worldGuideHTML(angkor,guides,{type:'FeatureCollection',features:[]});
 assert.match(html,/href="#angkor-precinct"/);
 assert.match(html,/id="angkor-precinct"[\s\S]*?data-precinct-footprint="northern-outer-library"/);
 assert.match(html,/href="#model-3d" aria-label="Western entrance gate · 3D"><path data-precinct-footprint="west-gate"/);
 assert.match(html,/data-precinct-footprint="central-gallery"/);
 assert.match(html,/data-precinct-footprint="southern-outer-library"[\s\S]*?href="#model-3d"/);
 assert.equal(html.match(/class="angkor-footprint angkor-modeled"/g)?.length,25);
 assert.match(html,/id="area-map"/);
});
test('guide validation rejects uncited claims, unsafe links, invalid geography and duplicate identities',()=>{
 for(const mutate of [
  (g:any)=>g.map.points[0].coordinates=[50,11],
  (g:any)=>g.map.points[0].sources=[],
  (g:any)=>g.sections[0].paragraphs[0].sources=['javascript:alert(1)'],
  (g:any)=>g.sections[0].paragraphs[0].sources=['https://unregistered.test/'],
  (g:any)=>g.atlasIds=['unknown'],
  (g:any)=>g.map.bounds=[30,12,32,10],
  (g:any)=>g.id='../escape',
 ]){const g=structuredClone(guide);mutate(g);assert.throws(()=>validateWorldGuides([g]));}
 assert.throws(()=>validateWorldGuides([guide,guide]));
});
test('static guides expose dated findings and citations, with one tooltip mechanism',()=>{
 const [g]=validateWorldGuides([guide]);
 const html=worldGuideHTML(g, [g], {type:'FeatureCollection',features:[]});
 assert.match(html,/3.2 million years ago/);
 assert.match(html,/href="#find-find"/);
 assert.match(html,/data-map-viewer/);
 assert.match(html,/Modern terrain/);
 assert.doesNotMatch(html,/<title>| title=|data-record|#story\//);
 const copy=structuredClone(g);copy.title='<img onerror=alert(1)>';
 assert.match(worldGuideHTML(copy,[copy],{type:'FeatureCollection',features:[]}),/&lt;img/);
});

test('guides lead with their map and chapter menu, preserve old anchors, and escape emphasis',()=>{
 const [g]=validateWorldGuides([{...guide,sectionAliases:{'reading-2':'reading-0'},sections:[{heading:'Evidence',paragraphs:[{text:'The **stone <tool>** was dated.',sources:[source]}]}]}]);
 const html=worldGuideHTML(g,[g],{type:'FeatureCollection',features:[]});
 const opening=html.slice(html.indexOf('class="world-guide-opening"'),html.indexOf('id="reading-2"'));
 assert.match(opening,/id="area-map"/);
 assert.match(opening,/aria-label="Page sections"/);
 assert.match(opening,/href="#reading-0"/);
 assert.match(html,/id="reading-2"[^>]*><\/span><section id="reading-0"/);
 assert.match(html,/<strong>stone &lt;tool&gt;<\/strong>/);
 assert.doesNotMatch(html,/Sources checked and linked above/);
 assert.throws(()=>validateWorldGuides([{...guide,sectionAliases:{'reading-0':'area-map'}}]),/section alias/i);
});

test('editorial date bounds override map labels and unfiltered links explain their destination',()=>{
 const [dated,undated]=[validateWorldGuides([{...guide,exploreBounds:{from:-428050,to:-35050}}])[0],validateWorldGuides([{...guide,map:{...guide.map,points:[{...guide.map.points[0],date:'Late Pleistocene'}]}}])[0]];
 const land={type:'FeatureCollection' as const,features:[]};
 assert.match(worldGuideHTML(dated,[dated],land),/#explore\?from=-428050&to=-35050/);
 assert.match(worldGuideHTML(undated,[undated],land),/#explore\?wrecks=0">Open the global map/);
});

test('Pacific guide maps cross the date line without moving find coordinates',()=>{
 const g=structuredClone(guide);g.map.bounds=[58,-49,245,72];g.map.points[0].coordinates=[-149.4,-17.6];
 const [valid]=validateWorldGuides([g]);const m=worldMapLayout(valid);const [x,y]=m.project([-149.4,-17.6]);
 assert.ok(x>0&&x<1200&&y>0&&y<m.height);
});
test('all published guide connections resolve and early activity comprises ten selected localities',async()=>{
 const guides=await readWorldGuides();
 for(const id of ['world-lucy','world-human-family','world-lascaux','world-terracotta-army','world-angkor-wat','world-taj-mahal','world-congo-river','world-roman-empire','world-hadrians-wall','world-stonehenge'])assert.ok(guides.some(g=>g.id===id),id);
 const early=guides.find(g=>g.id==='world-earliest-activity')!;
 assert.equal(early.map.points.length,10);
 for (const point of early.map.points) assert.ok(early.relatedGuideIds?.includes('world-'+point.id),point.id);
 assert.ok(early.relatedGuideIds?.includes('world-pre-1ma-world')&&early.relatedGuideIds?.includes('world-australopithecus-fossils'));
 for(const g of guides){const m=worldMapLayout(g);assert.ok(m.height>=599&&m.height<=1201,g.id);}
});
test('infrastructure and library guides share terrain with matching coordinates',async()=>{
 const guides=await readWorldGuides();
 const byId=new Map(guides.map(g=>[g.id,g]));
 const terrain = JSON.parse(readFileSync('data/guide-terrain/sources.json','utf8')).maps as {id:string;bounds:number[];file:string}[];
 for(const id of ['world-greek-roads-and-public-works','world-babylonia','world-alexandria-library']){
  const g=byId.get(id)!;
  const background=terrain.find(map=>map.id===g.map.terrainId)!;
  assert.equal(readFileSync('data/guide-terrain/'+background.file).subarray(8,12).toString(),'WEBP',id);
  assert.deepEqual(worldMapLayout(g).bounds,worldMapLayout(byId.get(background.id)!).bounds,id);
  assert.ok(g.map.points.every(p=>p.sources.length>0),id);
 }
 const invalid=structuredClone(guides);
 invalid.find(g=>g.id==='world-greek-roads-and-public-works')!.map.terrainId='world-roman-empire';
 assert.throws(()=>validateWorldGuides(invalid),/shared terrain must match/);
});
test('regional voyage connections retain canonical dates and reject reordered or stale anchors',()=>{
 const catalog=JSON.parse(readFileSync('data/voyages.json','utf8'));
 const {links}=JSON.parse(readFileSync('data/atlas-voyage-links.json','utf8'));
 validateAtlasVoyageLinks(links,catalog.voyages);
 const changed=structuredClone(links);changed[0].stops[0].arrival='1900-01-01';
 assert.throws(()=>validateAtlasVoyageLinks(changed,catalog.voyages),/Stale/);
 const ids=links.filter((l:{atlasId:string})=>l.atlasId==='europe').map((l:{voyageId:string})=>l.voyageId);
 const html=worldVoyagesHTML('europe',links,catalog.voyages,catalog.sources,ids);
 assert.match(html,/#voyage\/magellan-elcano-1519-1522/);
 assert.match(html,/Sanlúcar/);assert.match(html,/1519-09-20/);
});
test('a language guide has a valid place in the regional directory',()=>{
 assert.equal(validateWorldGuides([{...guide,category:'languages'}])[0].category,'languages');
});
test('unwrapped extents exclude points whose longitude is too far west',()=>{
 const g=structuredClone(guide);
 g.map.bounds=[270,0,300,30];g.map.points[0].coordinates=[-150,15];
 assert.throws(()=>validateWorldGuides([g]),/extent/);
 g.map.points[0].coordinates=[-75,15];
 const [valid]=validateWorldGuides([g]);
 assert.ok(Math.abs(worldMapLayout(valid).project([-75,15])[0]-600)<0.01);
});
test('number labels leave neighbouring mapped localities visible',()=>{
 const [g]=validateWorldGuides([guide]);
 g.map.points.push({...g.map.points[0],id:'nearby',coordinates:[31.011,11]});
 const html=worldGuideHTML(g,[g],{type:'FeatureCollection',features:[]});
 const centers=(radius:number)=>[...html.matchAll(new RegExp('<circle cx="([^"]+)" cy="([^"]+)" r="'+radius+'"','g'))].map(m=>[Number(m[1]),Number(m[2])]);
 const pins=centers(3),labels=centers(13);
 assert.equal(pins.length,2);assert.equal(labels.length,2);
 for(const [i,label] of labels.entries()){
  const otherPin=pins[1-i];
  assert.ok(Math.hypot(label[0]-otherPin[0],label[1]-otherPin[1])>=17,'Number marker obscures the other locality');
 }
});
test('voyage directory membership exactly matches reverse links, and anchors stay in order',()=>{
 const {links}=JSON.parse(readFileSync('data/atlas-voyage-links.json','utf8'));
 const catalog=JSON.parse(readFileSync('data/voyages.json','utf8'));
 const africa=links.filter((l:{atlasId:string})=>l.atlasId==='africa').map((l:{voyageId:string})=>l.voyageId);
 const bad=structuredClone(links);bad[0].stops.reverse();
 assert.throws(()=>validateAtlasVoyageLinks(bad,catalog.voyages),/stop/i);
 for(const ids of [africa.slice(1),[...africa,'invented'],[...africa,africa[0]]]){
  assert.throws(()=>worldVoyagesHTML('africa',links,catalog.voyages,catalog.sources,ids),/membership/i);
 }
});

test('early technology and watercraft are reciprocal guides with a dated evidence map',async()=>{
 const guides=await readWorldGuides();
 const technology=guides.find(g=>g.id==='world-early-technology');
 const boats=guides.find(g=>g.id==='world-early-watercraft');
 assert.ok(technology&&boats);
 assert.ok(technology.relatedGuideIds?.includes(boats.id));
 assert.ok(boats.relatedGuideIds?.includes(technology.id));
 assert.ok(guides.find(g=>g.id==='world-human-family')?.relatedGuideIds?.includes(technology.id));
 assert.ok(guides.find(g=>g.id==='world-ancient-shipwrecks')?.relatedGuideIds?.includes(boats.id));
 assert.ok(technology.map.points.some(p=>p.id==='lomekwi'&&p.date.includes('3.3 million')));
 assert.ok(technology.map.points.some(p=>p.id==='nok'));
 const land={type:'FeatureCollection' as const,features:[]};
 for (const [from,to] of [[technology,boats],[boats,technology]]) {
  const html=worldGuideHTML(from,guides,land);
  assert.match(html,new RegExp('href="'+to.id+'\\.html"'));
  assert.match(html,/aria-label="Jump to a period"/);
 }
});

test('farming guide compares early regions, selected food traits and varied field systems',async()=>{
 const guides=await readWorldGuides();
 const farming=guides.find(g=>g.id==='world-farming-origins');
 const maize=guides.find(g=>g.id==='world-maize-four-corners');
 assert.ok(farming&&maize);
 assert.ok(farming.relatedGuideIds?.includes(maize.id));
 assert.ok(maize.relatedGuideIds?.includes(farming.id));
 const crops=farming.sections.find(s=>s.heading==='How people changed the foods they grew');
 assert.ok(crops?.rows);
 const names=new Set(crops.rows.map(r=>r.cells[0]));
 for(const crop of ['Asian rice','African rice','African pearl millet','Sorghum','Maize','Cassava','Bananas'])assert.ok(names.has(crop),crop);
 const html=worldGuideHTML(farming,guides,{type:'FeatureCollection',features:[]});
 assert.match(html,/Compare regions in the same broad window/);
 assert.match(html,/href="world-maize-four-corners.html"/);
 assert.ok(maize.map.points.some(point=>point.id==='chaco'));
});

test('animal domestication compares dated evidence, ancestry and spread alongside farming',async()=>{
 const guides=await readWorldGuides();
 const animals=guides.find(g=>g.id==='world-animal-domestication');
 const farming=guides.find(g=>g.id==='world-farming-origins');
 const maize=guides.find(g=>g.id==='world-maize-four-corners');
 assert.ok(animals&&farming&&maize);
 for(const crops of [farming,maize]){
  assert.ok(crops.relatedGuideIds?.includes(animals.id));
  assert.ok(animals.relatedGuideIds?.includes(crops.id));
 }
 const taxa=new Set(animals.sections.flatMap(section=>(section.rows??[]).map(row=>row.cells[0])));
 for(const name of ['Sheep','Goats','Taurine cattle','Zebu cattle','Pigs','Chickens','Turkeys','Llamas and alpacas'])assert.ok(taxa.has(name),name);
 assert.match(animals.map.points.find(p=>p.id==='ban-non-wat')?.date??'',/1650–1250 BCE/);
 const html=worldGuideHTML(animals,guides,{type:'FeatureCollection',features:[]});
 assert.match(html,/Compare how farming began/);
 assert.match(html,/href="#find-ganj"/);
});

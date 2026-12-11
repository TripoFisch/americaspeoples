import {readdir,readFile,copyFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {esc} from '../src/dom';
const writingThemes={
 humor:'Jokes, proverbs and wry letters',
 accounts:'Receipts and accounts',
} as const;
type WritingTheme=keyof typeof writingThemes;
export interface WritingExample {
 id:string;title:string;language:string;script:string;date:string;place:string;coordinates:[number,number]|null;genre:string;objectId:string;atlasIds:string[];guideIds?:string[];
 themes?:WritingTheme[];
 original:{kind:'image'|'text';text?:string;file?:string;imageUrl?:string;sourceUrl:string;license:string;licenseUrl:string;creator:string;note:string;width?:number;height?:number;sha256?:string};
 translation:{text:string;translator:string;sourceUrl:string;kind:'excerpt'|'complete';rightsNote:string;license?:string;licenseUrl?:string;fullEditionUrl?:string};
 context:string;sources:{url:string;title:string}[];
}
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
export function originalLanguageTag(language:string):string{
 if(language.includes('Akkadian'))return 'akk';
 if(language==='Sumerian')return 'sux';
 if(language==='Coptic')return 'cop';
 if(language.includes('Greek'))return 'grc';
 if(language.includes('Egyptian'))return 'egy';
 if(language.includes('Chinese'))return 'lzh';
 if(language==='Latin')return 'la';
 if(language.includes('Nahuatl'))return 'nci';
 if(language.includes('Quechua'))return 'qu';
 if(language.includes('Zapotec'))return 'zap';
 if(language.includes('Maya'))return 'myn';
 return 'und';
}
const https=(v:unknown)=>{try{if(typeof v!=='string'||/[\u0000-\u0020]/.test(v))return false;const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
export function validateWritingExamples(input:unknown):WritingExample[]{
 if(!Array.isArray(input))throw Error('Expected writing examples');const ids=new Set<string>();
 for(const e of input as WritingExample[]){
  const fail=(s:string):never=>{throw Error(`${e?.id}: ${s}`);};
  if(!e||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id)||ids.has(e.id))fail('invalid or duplicate identity');ids.add(e.id);
  if(![e.title,e.language,e.script,e.date,e.place,e.genre,e.objectId,e.context].every(nonempty))fail('missing context');
  if(e.coordinates!==null&&(!Array.isArray(e.coordinates)||e.coordinates.length!==2||!e.coordinates.every(Number.isFinite)||Math.abs(e.coordinates[0])>180||Math.abs(e.coordinates[1])>90))fail('invalid location');
  if(!Array.isArray(e.atlasIds)||!e.atlasIds.length||e.atlasIds.some(a=>!['americas','europe','africa','asia-pacific'].includes(a)))fail('invalid atlas references');
  if(e.themes!==undefined&&(!Array.isArray(e.themes)||e.themes.some(theme=>!Object.hasOwn(writingThemes,theme))))fail('invalid reading theme');
  if(!Array.isArray(e.sources)||!e.sources.length||e.sources.some(s=>!https(s.url)||!nonempty(s.title)))fail('invalid sources');
  const sources=new Set(e.sources.map(s=>s.url)),o=e.original,t=e.translation;
  if(!o||!https(o.sourceUrl)||!sources.has(o.sourceUrl)||!https(o.licenseUrl)||![o.license,o.creator,o.note].every(nonempty))fail('original lacks source or rights');
  if(o.kind==='text'){if(!nonempty(o.text))fail('missing original-language text');}
  else if(o.kind==='image'){
   if(!o.file||!/^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/.test(o.file)||!https(o.imageUrl)||!o.sha256||!/^[0-9a-f]{64}$/.test(o.sha256)||![o.width,o.height].every(n=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0))fail('image is not a verified local asset');
  }else fail('invalid original type');
  if(!t||![t.text,t.translator,t.rightsNote].every(nonempty)||!['excerpt','complete'].includes(t.kind)||!https(t.sourceUrl)||!sources.has(t.sourceUrl)||t.licenseUrl!==undefined&&!https(t.licenseUrl))fail('translation lacks source or credit');
  if(t.fullEditionUrl!==undefined&&(!https(t.fullEditionUrl)||!sources.has(t.fullEditionUrl)))fail('complete translation lacks a listed source');
 }
 return input as WritingExample[];
}
export async function readWritingExamples():Promise<WritingExample[]>{
 const files=await readdir('data/writing-examples');const rows=[];
 for(const file of files.filter(f=>f.endsWith('.json')).sort()){
  const data=JSON.parse(await readFile('data/writing-examples/'+file,'utf8'));
  if(data.schemaVersion!==1)throw Error('Unknown writing collection schema');rows.push(...data.examples);
 }
 return validateWritingExamples(rows);
}
export function writingFeatureHTML(example:WritingExample):string{
 const {original,translation}=example;
 if(original.kind!=='image')return '';
 return `<figure class="world-writing-feature"><a href="#text-${esc(example.id)}"><img src="writing-media/${esc(original.file!)}" width="${original.width}" height="${original.height}" alt="${esc(example.title)} photographed for ${esc(original.creator)}" decoding="async"></a><figcaption><h2>${esc(example.title)}</h2><p>${esc(example.date)} · ${esc(example.place)}</p><blockquote>${esc(translation.text)}</blockquote><p><a href="#text-${esc(example.id)}">Read the object record</a> · <a href="${esc(translation.sourceUrl)}">${esc(translation.translator)}</a></p><small>Image: ${esc(original.creator)} · <a href="${esc(original.licenseUrl)}">${esc(original.license)}</a></small></figcaption></figure>`;
}
// The full collection adds filters. Individual guides reuse the same paired witness.
export function writingCollectionHTML(examples:WritingExample[],filters=true,heading='Originals and translations · ordinary lives in writing'):string{
 if(!examples.length)return '';
 return `<section id="everyday-texts" class="writing-collection">
  <h2>${esc(heading)}</h2>
${filters?writingFiltersHTML(examples):''}
  <div class="writing-examples">${examples.map(writingExampleHTML).join('')}</div>
${filters?'<p id="writing-empty" hidden>No matching texts. Try a different word or show everything.</p><script src="writing-collection.js" defer></script>':''}
 </section>`;
}

function writingFiltersHTML(examples:WritingExample[]):string{
 const languages=[...new Set(examples.map(e=>e.language))].sort();
 const genres=[...new Set(examples.map(e=>e.genre))].sort();
 return `<p>Read ancient jokes, household instructions and the paperwork behind everyday life. Compare each English reading with an artifact photograph or a credited transcription.</p>
  <nav aria-label="Americas reading context"><p>Continue into the Americas: <a href="maya-centers.html">Maya places</a> · <a href="maya-culture.html">Maya histories</a> · <a href="monte-alban.html">Monte Albán and the Oaxaca valleys</a> · <a href="inca-civilization.html">Inka histories</a>. Colonial texts retain their own dates and circumstances.</p></nav>
  <div class="writing-filters">
   <label>Find a word or object<input type="search" id="writing-search" placeholder="Try donkey, bread, debt, neighbor…"></label>
   <label>Theme<select id="writing-theme"><option value="">All themes</option>${Object.entries(writingThemes).map(([value,label])=>`<option value="${value}">${esc(label)}</option>`).join('')}</select></label>
   <label>Language<select id="writing-language"><option value="">All languages</option>${languages.map(l=>`<option>${esc(l)}</option>`).join('')}</select></label>
   <label>Kind of text<select id="writing-genre"><option value="">All kinds</option>${genres.map(g=>`<option>${esc(g)}</option>`).join('')}</select></label>
   <label>Region<select id="writing-region"><option value="">Across the atlases</option><option value="americas">Americas &amp; Pacific</option><option value="africa">Africa &amp; Middle East</option><option value="europe">Europe &amp; Mediterranean</option><option value="asia-pacific">Asia</option></select></label>
   <button type="button" id="writing-reset">Show everything</button>
  </div>
  <p id="writing-result-count" role="status">${examples.length} texts to explore</p>`;
}

function writingExampleHTML(example:WritingExample):string{
 const {original,translation}=example;
 // ATF transliterations represent the source in Latin characters, not in the wedge script.
 const scriptTag=example.script.includes('transliteration')?'-Latn':'';
 const languageTag=originalLanguageTag(example.language)+scriptTag;
 const imagePath=original.kind==='image'?`writing-media/${esc(original.file!)}`:'';
 const locationNote=example.coordinates
  ?`Approximate geographical reference: ${example.coordinates[1]}°, ${example.coordinates[0]}°. Read the place description for findspot or collection context.`
  :'No location is plotted where the provenance is insufficient.';
 return `<article id="text-${esc(example.id)}" class="writing-example"
  data-writing-themes="${esc(example.themes?.join(' ')??'')}" data-writing-language="${esc(example.language)}"
  data-writing-genre="${esc(example.genre)}" data-writing-region="${esc(example.atlasIds.join(' '))}">
  <div class="eyebrow">${esc(example.language)} · ${esc(example.genre)}</div>
  <h3>${esc(example.title)}</h3>
  <p class="writing-identity">${esc(example.date)} · ${esc(example.place)}<br>${esc(example.objectId)}</p>
  <p>${esc(example.context)}</p>
  <div class="writing-pair">
   <section>
    <h4>${imagePath?'The surviving object':'Original-language text'}</h4>
    ${imagePath?`<a href="${imagePath}"><img src="${imagePath}" width="${original.width}" height="${original.height}" loading="lazy" decoding="async" alt="${esc(example.objectId)}: original ${esc(example.script)} writing; see the witness note below"></a>
     <p><a href="${imagePath}">Open the full-size original image ↗</a></p>`
      :`<div class="original-text" lang="${languageTag}" dir="auto">${esc(original.text!)}</div>`}
    <p class="witness-note">${esc(original.note)}</p>
    <p class="writing-credit">${esc(original.creator)} · <a href="${esc(original.sourceUrl)}">Original source</a> · <a href="${esc(original.licenseUrl)}">${esc(original.license)}</a></p>
   </section>
   <section>
    <h4>English translation · ${translation.kind}</h4>
${translation.fullEditionUrl?`    <p><a href="${esc(translation.fullEditionUrl)}">Read the complete English translation line by line ↗</a></p>`:''}
    <blockquote>${esc(translation.text)}</blockquote>
    <p class="writing-credit">${esc(translation.translator)} · <a href="${esc(translation.sourceUrl)}">Translation source</a></p>
    <p class="writing-credit">${esc(translation.rightsNote)}${translation.licenseUrl?` <a href="${esc(translation.licenseUrl)}">${esc(translation.license??'Translation license')}</a>`:''}</p>
   </section>
  </div>
  <details><summary>Object, sources and reading notes</summary>
   <ul>${example.sources.map(source=>`<li><a href="${esc(source.url)}">${esc(source.title)}</a></li>`).join('')}</ul>
   <p>${locationNote} Consult the edition for uncertain signs, missing passages and alternative readings.</p>
  </details>
 </article>`;
}
export async function copyWritingAssets(){
 await mkdir('sites/writing-media',{recursive:true});
 const examples=await readWritingExamples();
 for(const e of examples)if(e.original.kind==='image'){
  const o=e.original,bytes=await readFile('data/writing-media/'+o.file);
  if(createHash('sha256').update(bytes).digest('hex')!==o.sha256)throw Error('Writing image checksum mismatch '+e.id);
  await copyFile('data/writing-media/'+o.file,'sites/writing-media/'+o.file);
 }
 for(const file of ['NotoSansCuneiform-Regular.ttf','NotoSansCuneiform-OFL.txt','NotoSansCoptic-Regular.ttf','NotoSansCoptic-OFL.txt'])await copyFile('data/writing-media/'+file,'sites/writing-media/'+file);
 await copyFile('scripts/writing-collection-browser.js','sites/writing-collection.js');return examples;
}
export const writingCollectionCSS=`@font-face{font-family:AtlasCuneiform;src:url('writing-media/NotoSansCuneiform-Regular.ttf')}@font-face{font-family:AtlasCoptic;src:url('writing-media/NotoSansCoptic-Regular.ttf')}.writing-filters{display:flex;gap:1rem;flex-wrap:wrap;padding:1rem;background:#CFD6DA;border:1px solid #8E99A0;border-radius:8px}.writing-filters label{min-width:0;display:flex;flex:1 1 170px;flex-direction:column;font-size:.85rem;font-weight:bold}.writing-filters input,.writing-filters select,.writing-filters button{font:inherit;padding:.65rem;border:1px solid #8E99A0;background:#F2F6F8;color:#10171A;max-width:100%;min-height:44px}.writing-filters button{align-self:end;cursor:pointer}.writing-example{padding:1.5rem 0;border-top:2px solid #B4BEC4;scroll-margin-top:1rem}.writing-example>h3{font-size:1.6rem}.writing-identity{color:#A63108}.writing-pair{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem}.writing-pair section{min-width:0}.writing-pair img{width:100%;height:auto;max-height:480px;object-fit:contain;background:#E3E8EB}.original-text{font-family:AtlasCuneiform,AtlasCoptic,'Segoe UI Historic',serif;white-space:pre-wrap;overflow-wrap:anywhere;font-size:1.35rem;line-height:1.9;padding:1rem;background:#F2F6F8;max-height:500px;overflow:auto}.writing-pair blockquote{margin:0;padding:1rem 1.2rem;background:#DCEBDD;border-left:4px solid #3B783D;white-space:pre-wrap}.writing-credit,.witness-note{font-size:.85rem;overflow-wrap:anywhere}.writing-example[hidden]{display:none}@media(max-width:700px){.writing-pair{grid-template-columns:1fr}.writing-example>h3{font-size:1.3rem}}`;

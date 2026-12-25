import type {MapRecord, Place} from './model';
import {esc, escInline} from './dom';
import {timeLabel} from './time';
import {deepTimeLabel} from './world-model';
import {contextDateMeaning} from './date-context';

/** Strip repetitive internal/legal boilerplate sentences from reader-facing record cards. */
const BOILERPLATE_SENTENCES = [
  /\s*Approximate public locality anchor;\s*not an excavated building footprint or a reconstructed battle line\.?/gi,
  /\s*Public source consulted[^.]*;\s*factual description independently written for this atlas\.?/gi,
  /\s*Source-specific factual synthesis;\s*geographic precision and chronology are recorded separately\.?/gi,
  /\s*Local evidence is distinguished from regional culture labels\.\s*Coverage is selected,\s*not a census of every community or encounter\.?/gi,
  /\s*[^.]*retained privately\.?/gi,
];

export function cleanReaderNote(text: string | undefined, fallback = ''): string {
  let out = String(text ?? '').trim();
  for (const re of BOILERPLATE_SENTENCES) out = out.replace(re, '');
  out = out.replace(/\s{2,}/g, ' ').trim();
  return out || fallback;
}

/** Older imports contain audit notes in the summary field. Never make those
 * the visitor's only explanation of an archaeological find or historical event. */
const auditSummary=/^(?:This review (?:separates|distinguishes)|Separate named archaeological context|Narrow source-checked finding|Research intake reviewed|This record (?:preserves a study-specific result|retains a source-specific result)|Source-specific (?:observations are retained|finding with chronology)|Independent intake review|This language record preserves)/i;
export function readerSummary(r:MapRecord):string{
 if(r.review.summary.trim()&&!auditSummary.test(r.review.summary))return r.review.summary;
 const meaningful=r.claims.filter(c=>!/(?:geograph|chronology-context|date-context|location|coordinate)/i.test(c.id));
 const claim=meaningful.find(c=>c.status==='well-supported')??meaningful[0];
 if(!claim)return 'The description of this finding still needs to be added. Open the sources for the available evidence.';
 return (claim.status==='disputed'?'Disputed interpretation: ':claim.status==='under discussion'?'Proposed interpretation: ':'')+claim.text;
}

const processContext=/^(?:Local evidence is distinguished|A dated establishment|The record keeps|A source window|This dated observation|Source-specific findings|Selected evidence|The point locates|Known physical location|This is a dated observation|Different evidence types|Political claims|This mapped observation|Material traditions|Population (?:size is unknown|unknown)|A built colonial|Structures, artifacts|The date belongs|Artifact types, sample dates|Named architectural evidence)/i;
export function readerContext(r:MapRecord):string{
 if(!('discussion' in r.review))return '';
 const text=r.review.discussion??'';
 return text&&!processContext.test(text)&&text!==r.review.summary?text:'';
}
export function readerFacts(r:MapRecord):{id:string;text:string}[]{
 const summary=readerSummary(r);
 const context=readerContext(r);
 return r.claims.filter(c=>c.status==='well-supported'&&!/(?:geograph|chronology-context|date-context|location|coordinate)/i.test(c.id)&&c.text!==summary&&!summary.includes(c.text)&&!c.text.includes(summary)&&!context.includes(c.text)).slice(0,3).map(c=>({id:c.id,text:c.text}));
}

function placeName(p:Place):string{
 // Remove known editorial suffixes, never infer a nearby town from coordinates.
 return p.name.replace(/\s*[—–]\s*(?:schematic\s+)?(?:regional|display|public|approximate|generalized|coarse)[^—–]*(?:anchor|reference|point|cent(?:er|re))[^—–]*$/i,'').replace(/\s*\((?:schematic |approximate |regional |public |coarse )*(?:anchor|display point|reference point)\)$/i,'').trim();
}
export function readerLocation(r:MapRecord):string{
 if(r.location&&r.destination)return `From ${placeName(r.location)} to ${placeName(r.destination)}`;
 if(r.location){
  const regional=/regional|generalized|coarse|rounded regional/i.test(r.location.precision+' '+r.location.name);
  const name=placeName(r.location);
  return regional&&!/^near\b/i.test(name)?'Near '+name:name;
 }
 if(r.overlay?.geometry){
  const prefix=r.title.split(/\s*[—–:]\s*/)[0]?.trim();
  return prefix&&prefix.length>2&&prefix.length<48?`${prefix} (mapped area)`:'Mapped area or route.';
 }
 return 'The place has not yet been located on this map.';
}
export function readerDateMeaning(r:MapRecord):string{
 if(r.time.kind==='unplaced')return 'The date has not been established.';
 const context=contextDateMeaning(r);if(context)return context;
 if(r.time.kind==='occurrence'&&r.time.start!==r.time.end)return 'The event or find is dated to somewhere within this range.';
 return r.time.approximate?'The date is approximate.':'The source dates this evidence to the time shown.';
}

/** The main panel answers what, where and when; specialist qualifications remain
 * one click away, alongside the original dating description and geographic limits. */
export function readerTimeDisplay(r:MapRecord):string{
 if(r.time.kind!=='unplaced'&&r.time.start!==null&&r.time.start<=-1000000){
  return `${deepTimeLabel(r.time.start)}${r.time.end!==null&&r.time.end!==r.time.start?' – '+deepTimeLabel(r.time.end):''}`;
 }
 return timeLabel(r.time);
}

/** The main panel answers what, where and when; specialist qualifications remain
 * one click away, alongside the original dating description and geographic limits. */
export function readerDetailHTML(r:MapRecord):string{
 const facts=readerFacts(r).filter(f=>!/typological coexistence|dedicated radiocarbon|source audit|\bmodeled\b|\bmodelled\b/i.test(f.text));
 const ctx=cleanReaderNote(readerContext(r));
 const ctxHTML=ctx&&!/source audit|\bmodeled\b|\bmodelled\b/i.test(ctx)?`<p class="reader-context">${escInline(ctx)}</p>`:'';
 const summary=cleanReaderNote(readerSummary(r),readerSummary(r));
 const limitations=cleanReaderNote(r.review.limitations,'Dating and geographic extent follow the linked primary sources.');
 const precision=cleanReaderNote(r.location?.precision??r.overlay?.precision,'Area-level coordinates');
 return `<section class="reader-evidence"><h5>What this shows</h5><p class="reader-finding">${escInline(summary)}</p>${ctxHTML}${facts.length?`<ul class="reader-facts">${facts.map(f=>`<li>${escInline(f.text)}</li>`).join('')}</ul>`:''}<dl class="record-precision"><dt>Where</dt><dd>${esc(readerLocation(r))}</dd><dt>When</dt><dd>${esc(readerTimeDisplay(r))}<span class="reader-date-meaning">${esc(readerDateMeaning(r))}</span></dd></dl><details class="reader-methods"><summary>Dating &amp; map notes</summary><p><strong>Limits:</strong> ${escInline(limitations)}</p><p><strong>Dating:</strong> ${esc(r.time.original)} ${esc(r.time.method)}</p><p>${escInline(r.time.interpretation)}</p><p><strong>Coordinates:</strong> ${esc(precision)}</p>${r.destination?`<p><strong>Destination:</strong> ${esc(cleanReaderNote(r.destination.precision,'Area-level coordinates'))}</p>`:''}</details></section>`;
}

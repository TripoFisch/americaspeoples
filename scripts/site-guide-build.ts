import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { marked } from 'marked';
import { build as esbuild } from 'esbuild';
import {copyReferenceMaps,hasChacoRoadSheets,referenceMapsHTML,type GuideReferenceMaps} from './guide-reference-maps';
import {guideMapViewerCSS} from '../src/guide-map-viewer';
import {createGuideMaps,siteOverviewHTML} from '../src/site-overview-map';
import type {SiteGuide} from '../src/site-guides';
import {createHash} from 'node:crypto';
import { roadMapHTML, type RoadNetwork } from '../src/road-map';
import type { EvidenceRecord } from '../src/model';
import type { WorldData } from '../src/world-model';
import { guideNarrativeHTML, guideReadingHTML, copyGuideMedia, guideReadingCSS, safeSourceURL, type Enrichment, type GuideMedia } from './guide-enrichment';
import { buildSourceAttributions, attributionCSS } from './source-attribution-build';
import { guideConnectionsHTML, guideConnectionsCSS } from './guide-connections';
import { topics } from '../src/topic-dives';
import { villagePlansHTML, villagePlanCSS, type VillagePlan } from './village-plan-build';
import {buildWorldGuides} from './world-guide-build';
import type {WorldGuideIndex} from '../src/world-guide-model';
import { copySite3DModels, site3DCSS, site3DHTML, validateSite3DManifest, type Site3DManifest } from './site-3d-build';
import { guideSectionNavigation, siteGuideLayoutCSS } from './site-guide-layout';
import { siteMapOpening, siteMapOpeningCSS } from './site-map-opening';
import { sitePlanOpening, sitePlanOpeningMediaId } from './site-plan-opening';
import { teotihuacanOpening } from './teotihuacan-opening';
import { calakmulOpening } from './calakmul-opening';
import { chanChanOpening } from './chan-chan-opening';
import { chavinOpening } from './chavin-opening';
import { copanOpening } from './copan-opening';
import { lanseOpening } from './lanse-opening';
import { lowryOpening } from './lowry-opening';
import { monteAlbanOpening } from './monte-alban-opening';
import { paquimeOpening } from './paquime-opening';
import { tulumOpening } from './tulum-opening';
import { salmonOpening } from './salmon-opening';
import { sanAgustinOpening } from './san-agustin-opening';
import { sandCanyonOpening } from './sand-canyon-opening';
import { tierradentroOpening } from './tierradentro-opening';
import { tiwanakuOpening } from './tiwanaku-opening';
import { upanoOpening } from './upano-opening';
import { northernCentralAmericaOpening } from './northern-central-america-opening';
import { northwestPassageOpening } from './northwest-passage-opening';
import { southernOceanOpening } from './southern-ocean-opening';
import { chacoCultureOpening } from './chaco-culture-opening';
import { siteChronologyOpening, siteChronologyOpeningCSS } from './site-chronology-opening';
import { incaRoadOpening, incaRoadOpeningCSS } from './inca-road-opening';
import { APP_ORIGIN, buildArticleJsonLd, renderSeoHead, truncateDescription, type GuideSeoOptions } from './seo';
export type { GuideSeoOptions } from './seo';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Safe rendering for independently authored Markdown. Raw third-party research
 * reports are not inputs to the public site-guide build. */
export function researchMarkdown(document: string): string {
  return marked.parse(document.replace(/</g, '&lt;'), { async: false, walkTokens(token) {
    if (token.type === 'link' || token.type === 'image') {
      // Older paper URLs and automatically linked author addresses occur in
      // verbatim source excerpts. Preserve these inert protocols, never scripts.
      if (!token.href.startsWith('#') && !/^(?:https?:\/\/|mailto:)[^\u0000-\u0020]+$/i.test(token.href)) throw new Error('Unsafe research link');
    }
  } }) as string;
}
type Paragraph = {text:string;sources:string[]};
type Content = {id:string;title:string;intro:string;sections:{heading:string;columns?:[string,string,string,string];paragraphs:Paragraph[];rows:{name:string;dates:string;architecture:string;limits:string;sources:string[]}[]}[];sources:{url:string;title:string}[];roadNetwork?:RoadNetwork};
type Guide = SiteGuide;
type ResearchStatus = {id:string;title:string;url:string;publication:'private-source-links-only'|'original-source-review'};
export function researchStatusHTML(review:ResearchStatus):string {
  if(review.publication==='original-source-review'){
    const url=new URL(review.url);if(url.protocol!=='https:'||url.username||url.password)throw Error('Unsafe research source');
    return `<div class="eyebrow">RESEARCH SOURCES</div><h1>${esc(review.title)}</h1><p>Assembled from cited original publications and institutional records. Internal working notes are retained privately.</p><p><a href="${esc(review.url)}">Read the coverage review and source decisions ↗</a></p>`;
  }
  if(review.publication!=='private-source-links-only') throw Error('Research requires private source status');
  const url=new URL(review.url);
  if(url.protocol!=='https:' || url.hostname!=='consensus.app' || url.username || url.password) throw Error('Unsafe research source');
  return `<div class="eyebrow">LITERATURE DISCOVERY</div><h1>${esc(review.title)}</h1><div class="notice"><p>Primary papers for this topic were discovered via Consensus and checked directly against the linked original publications. Full third-party Consensus summaries are retained privately.</p><p><a href="${esc(review.url)}">Explore related literature on Consensus ↗</a></p></div>`;
}
const css = `:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#E3E8EB;color:#10171A;font:16px/1.65 system-ui,sans-serif}a{color:#244D26}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #A63108;outline-offset:2px}
header.topbar{min-height:46px;padding:6px 18px;background:#10171A;border-bottom:1px solid #525D64;color:#F2F6F8;display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap}
header.topbar .brand{display:flex;align-items:center;gap:9px;color:#F2F6F8;text-decoration:none;flex-shrink:0}
header.topbar .brand-mark{color:#72B273;font-size:16px;line-height:1}
header.topbar .brand strong{display:block;font-size:14px;font-weight:700;color:#F2F6F8;line-height:1.15;white-space:nowrap}
header.topbar .brand small{display:block;font-size:9px;letter-spacing:.14em;color:#B4BEC4;line-height:1.1}
header.topbar nav[aria-label="Main navigation"]{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
header.topbar nav[aria-label="Main navigation"] a{padding:5px 10px;border-radius:5px;font-size:13px;font-weight:600;color:#F2F6F8;text-decoration:none;white-space:nowrap;line-height:1.2}
header.topbar nav[aria-label="Main navigation"] a:hover{background:#DCEBDD;color:#10171A}
header.topbar nav[aria-label="Main navigation"] a.active{background:#569E56;color:#10171A;font-weight:700}
header.topbar .header-about{margin-left:auto;color:#97C798;font-size:12px;font-weight:600;text-decoration:none;white-space:nowrap}
header.topbar .header-about:hover{color:#F2F6F8;text-decoration:underline}
main{max-width:1160px;margin:auto;padding:1.75rem 2rem 5rem}h1{font-size:clamp(2rem,4.5vw,3.1rem);line-height:1.15;color:#10171A;font-family:Georgia,serif;margin:.35rem 0 .85rem}h2{margin-top:2.4rem;scroll-margin-top:1rem;color:#10171A;font-family:Georgia,serif}h3{line-height:1.3;color:#10171A}.eyebrow{font-size:.78rem;text-transform:uppercase;letter-spacing:.12em;color:#3B783D;font-weight:700}.lead{font-size:1.15rem;max-width:75ch;color:#10171A}.notice{border-left:4px solid #3B783D;background:#DCEBDD;color:#10171A;padding:1rem 1.4rem;border-radius:0 6px 6px 0}table{width:100%;border-collapse:collapse;font-size:.93rem;background:#F2F6F8}td,th{vertical-align:top;text-align:left;padding:.75rem;border:1px solid #8E99A0}th{background:#CFD6DA;color:#10171A}.table-scroll{overflow:auto}.source-links a{margin-right:.6rem}details{padding:1rem;border:1px solid #8E99A0;background:#F2F6F8;margin-top:1rem;border-radius:6px}summary{cursor:pointer;font-weight:bold;color:#10171A}.site-card{background:#F2F6F8;border:1px solid #B4BEC4;border-radius:8px;padding:1.2rem;margin:1rem 0}.site-card p{max-width:85ch;color:#10171A}.road-map>svg{width:100%;height:auto}.road-map text{font-family:system-ui,sans-serif}.local-nav{display:flex;flex-wrap:wrap;gap:6px 10px;margin:1.1rem 0 1.4rem;padding:10px 12px;background:#F2F6F8;border:1px solid #B4BEC4;border-radius:8px}.local-nav a{font-size:.85rem;font-weight:600;padding:4px 9px;border-radius:5px;text-decoration:none;background:#E3E8EB;color:#10171A}.local-nav a:hover{background:#DCEBDD;color:#244D26}.atlas-crosslinks{margin:1.75rem 0;padding:1rem 1.25rem;background:#DCEBDD;border:1px solid #72B273;border-radius:8px}.atlas-crosslinks h2{margin-top:0}.atlas-crosslinks p{margin:.5rem 0 0;font-weight:600}.guide-crumb{font-size:.88rem;color:#525D64;margin:0 0 .5rem}.guide-crumb a{font-weight:600;text-decoration:none}.guide-crumb a:hover{text-decoration:underline}.guide-action-bar{display:flex;flex-wrap:wrap;gap:8px;margin:.85rem 0 1rem}.guide-return-btn,.guide-action-link{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:6px;font-size:.9rem;font-weight:700;text-decoration:none;border:1px solid #3B783D;background:#DCEBDD;color:#244D26}.guide-action-link{background:#244D26;color:#F2F6F8;border-color:#10171A}.guide-return-btn:hover{background:#C6E0C8}.guide-action-link:hover{background:#3B783D}footer{padding:1.5rem 5%;border-top:1px solid #8E99A0;background:#CFD6DA;color:#10171A;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 20px;font-size:.9rem}footer nav{display:flex;flex-wrap:wrap;gap:8px 16px}footer a{color:#244D26;font-weight:600}code{overflow-wrap:anywhere}.site-overview{margin:1.5rem 0 2rem}.site-overview h2{margin-top:1rem}.site-overview figcaption{font-size:.82rem;margin:.6rem 0;color:#525D64}.site-overview-key{font-size:.9rem}.site-overview-key>li{margin:.6rem 0;padding:.4rem}.site-overview-key details{padding:.4rem .6rem;margin:.2rem 0}.site-overview svg a:focus-visible{outline:3px solid #A63108}.site-overview svg a:hover rect{fill:#DCEBDD}@media(max-width:700px){header.topbar{padding:8px 10px;gap:6px}header.topbar nav[aria-label="Main navigation"]{order:3;width:100%}header.topbar nav[aria-label="Main navigation"] a{font-size:11.5px;padding:4px 7px}header.topbar .header-about{margin-left:auto;font-size:11.5px}main{padding:1.1rem 1rem 4rem}td,th{padding:.45rem}}`;
/** CSS shared by every guide page, written once to sites/guide.css instead of
 *  being inlined into each of the ~220 generated pages. Page-specific CSS
 *  (pageCSS) stays inline. */
export function guideStylesheet():string{return `${css}${guideMapViewerCSS}${guideReadingCSS}${attributionCSS}${guideConnectionsCSS}${site3DCSS}${siteGuideLayoutCSS}`;}
/** Content hash, so browsers refetch the shared stylesheet whenever it changes. */
const guideStylesheetVersion=():string=>createHash('sha256').update(guideStylesheet()).digest('hex').slice(0,12);
const atlasFaviconHref = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2310171A'/%3E%3Cpath d='M16 5L27 16L16 27L5 16Z' fill='none' stroke='%2372B273' stroke-width='2.5'/%3E%3Ccircle cx='16' cy='16' r='3.5' fill='%2372B273'/%3E%3C/svg%3E";
const UMAMI_WEBSITE_ID = '1d33ce1e-1cb0-4299-8b30-9bbe3fc50a47';
const guideAnalyticsJS = `(function(){
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  function disabled(){ try { return localStorage.getItem('umami.disabled') === '1'; } catch { return false; } }
  if (disabled()) return;
  function bucket(s){ return s<5?'<5s':s<15?'5-15s':s<30?'15-30s':s<60?'30-60s':s<180?'1-3m':s<600?'3-10m':'10m+'; }
  var activeMs = 0;
  var visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  var flushed = false;
  function pause(){ if (visibleSince !== null) { activeMs += Math.max(0, performance.now() - visibleSince); visibleSince = null; } }
  function resume(){ if (document.visibilityState === 'visible' && visibleSince === null) visibleSince = performance.now(); }
  function flush(){
    pause();
    var seconds = Math.round(activeMs / 1000);
    if (!flushed && seconds >= 5 && !disabled() && window.umami && typeof window.umami.track === 'function') {
      flushed = true;
      try { window.umami.track('engaged_time', { page: location.pathname, seconds: seconds, bucket: bucket(seconds) }); } catch {}
    }
    activeMs = 0;
  }
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') flush(); else { flushed = false; resume(); } });
  window.addEventListener('pagehide', flush);
})();\n`;
export function shell(title:string, body:string, up='../', pageCSS='', activeNav='#dives', seo?:GuideSeoOptions):string {
  const navItems:[string,string][]=[['#world','World'],['#movie','Americas'],['#atlas/pacific','Pacific'],['#atlas/africa','Africa'],['#atlas/europe','Europe'],['#atlas/asia-pacific','Asia'],['#explore','Explore'],['#dives','Deep dives'],['#physical','Climate'],['#library','Library']];
  const navHTML=navItems.map(([href,label])=>`<a href="${up}${href}"${href===activeNav?' class="active"':''}>${label}</a>`).join('');
  const pageTitle=`${title} · The Spread of Peoples`;
  const isNoindex=Boolean(seo?.robots&&/^noindex\b/i.test(seo.robots));
  const analyticsHead=isNoindex?'':`<script defer src="/u/script.js" data-website-id="${UMAMI_WEBSITE_ID}" data-host-url="/u" data-domains="americaspeoples.11mosswood.us" data-do-not-track="true" data-performance="true"></script><script defer src="${up}sites/guide-analytics.js"></script>`;
  const seoHead=seo?renderSeoHead({
    title:pageTitle,
    description:seo.description,
    canonicalUrl:`${APP_ORIGIN}/${seo.path.replace(/^\/+/,'')}`,
    ogType:seo.ogType??'article',
    robots:seo.robots,
    keywords:seo.keywords,
    jsonLd:isNoindex?undefined:buildArticleJsonLd({
      title,
      description:seo.description,
      url:`${APP_ORIGIN}/${seo.path.replace(/^\/+/,'')}`,
      about:seo.about,
      schemaType:seo.schemaType??'Article',
      breadcrumbs:seo.breadcrumbs??[
        {name:'The Spread of Peoples',url:`${APP_ORIGIN}/`},
        {name:'Deep Dives',url:`${APP_ORIGIN}/sites/index.html`},
        {name:title,url:`${APP_ORIGIN}/${seo.path.replace(/^\/+/,'')}`},
      ],
    }),
  }):'';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageTitle)}</title>${seoHead}${analyticsHead}<link rel="icon" type="image/svg+xml" href="${atlasFaviconHref}"><link rel="stylesheet" href="${up}sites/guide.css?v=${guideStylesheetVersion()}">${pageCSS?`<style>${pageCSS}</style>`:''}</head><body><header class="topbar"><a class="brand" href="${up}#world"><span class="brand-mark" aria-hidden="true">◈</span><span><strong>The Spread of Peoples</strong><small>ALASKA BLACKFISH</small></span></a><nav aria-label="Main navigation">${navHTML}</nav><a class="header-about" href="${up}#about" aria-label="About this atlas">About ↗</a></header><main>${body}</main><footer><span>TripoFisch · The Spread of Peoples</span><nav aria-label="Atlas footer"><a href="${up}sites/sources-attributions.html">Sources &amp; licenses</a><a href="${up}#library">Library</a><a href="${up}#about">Methodology</a><a href="https://tripofisch.com/privacy/">Privacy &amp; analytics</a></nav></footer>${body.includes('data-map-viewer')?`<script type="module" src="${up}sites/guide-map-viewer.js"></script>`:''}${body.includes('data-site-3d')?`<script type="module" src="${up}sites/site-3d-viewer.js"></script>`:''}</body></html>`;
}
const links = (urls:string[]) => `<span class="source-links">${urls.map((u,i) => `<a href="${safeSourceURL(u)}">Source ${i+1} ↗</a>`).join(' ')}</span>`;
export async function buildSiteGuides():Promise<void> {
  await writeFile('sites/guide.css',guideStylesheet()+'\n');
  await writeFile('sites/guide-analytics.js',guideAnalyticsJS);
  const enrichment = JSON.parse(await readFile('data/guide-enrichment.json','utf8')) as Enrichment;
  const media = JSON.parse(await readFile('data/guide-media/manifest.json','utf8')) as GuideMedia;
  const {guides} = JSON.parse(await readFile('data/site-guides.json','utf8')) as {guides:Guide[]};
  const {guides:worldIndex} = JSON.parse(await readFile('data/world-guide-index.json','utf8')) as {guides:WorldGuideIndex[]};
  const connectionTargets = [...guides, ...worldIndex.map(({relatedGuideIds: _regionalLinks, ...target})=>target)];
  const {pages} = JSON.parse(await readFile('data/site-guide-content.json','utf8')) as {pages:Content[]};
  const {reviews} = JSON.parse(await readFile('data/site-research-reviews.json','utf8')) as {reviews:ResearchStatus[]};
  const {records} = JSON.parse(await readFile('dist/dataset.json','utf8')) as {records:EvidenceRecord[]};
  const { plans } = JSON.parse(await readFile('data/village-plans.json', 'utf8')) as { plans: VillagePlan[] };
  const site3d = JSON.parse(await readFile('data/site-3d-models.json', 'utf8')) as Site3DManifest;
  const worldCatalogue = JSON.parse(await readFile('dist/world-catalogue.json','utf8')) as WorldData;
  await validateSite3DManifest(site3d, media, records, undefined, worldCatalogue.evidence);
  await copySite3DModels(site3d);
  await esbuild({
    entryPoints: ['src/site-3d-viewer.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: ['chrome110', 'firefox115', 'safari16'],
    outfile: 'sites/site-3d-viewer.js',
    minify: true,
    legalComments: 'eof',
  });
  const guideIds = new Set(guides.map(guide => guide.id));
  if (!Array.isArray(plans) || plans.some(plan => !plan || !guideIds.has(plan.guideId))) {
    throw new Error('Village plans require registered guides');
  }
  for (const image of media.images) {
    if (image.role === 'site-plan' && !plans.some(plan => plan.mediaId === image.id) &&
        !image.guideIds.some(id => sitePlanOpeningMediaId(id)===image.id)) {
      throw new Error('Missing village plan for guide image: ' + image.id);
    }
  }
  const villageSections = new Map(guides.map(guide => [guide.id, villagePlansHTML(guide.id, plans, media, records)]));
  await copyGuideMedia(media);
  const referenceMaps=JSON.parse(await readFile('data/guide-maps/manifest.json','utf8')) as GuideReferenceMaps;
  await copyReferenceMaps(referenceMaps);
  const terrain=JSON.parse(await readFile('data/guide-terrain/sources.json','utf8')) as {maps:{id:string;bounds:number[];file:string;contourIntervalMeters:number;sha256:string;pixels:number[];sampleSpacingMeters?:number}[]};
  const reports = new Map(reviews.map(r => [r.id,r]));
  await mkdir('sites/reports',{recursive:true});
  for(const review of reviews) {
    await writeFile(`sites/reports/${review.id}.html`,shell(review.title,researchStatusHTML(review),'../../','',undefined,{
      path:`sites/reports/${review.id}.html`,
      description:`Literature discovery and source access notice for ${review.title}.`,
      robots:'noindex,follow',
    }));
    if(review.publication==='original-source-review'){
      await writeFile(`sites/reports/${review.id}.md`,`# ${review.title}\n\nThis study uses original publications and institutional records. Source-check notes are retained privately; public guides present independently authored summaries and source links.\n\n[Coverage review and source decisions](${review.url})\n`);
      continue;
    }
    await writeFile(`sites/reports/${review.id}.md`,`# ${review.title}\n\nWe use Consensus to discover literature. Its full Deep Research reviews are retained privately; we do not reproduce them here.\n\n[Explore this research on Consensus](${review.url})\n\nVisit Consensus to explore its reviews and the literature yourself; access may require your own account. The atlas’s own deep dives are separately authored and checked against linked primary sources.\n`);
  }
  for(const guide of guides) {
    const content = pages.find(p => p.id===guide.id);
    if(!content || !content.sections.length) throw Error('Missing populated site guide '+guide.id);
    const review = reports.get(guide.report);if(!review) throw Error('Missing research source status '+guide.report);
    const includedIds=new Set([...guide.recordIds,...guide.referenceRecordIds??[]]);
    const rows = records.filter(r => includedIds.has(r.id));
    const maps=guide.kind==='culture'&&!guide.mapRecordIds?[]:createGuideMaps(guide,records,guides).filter(map=>guide.kind!=='culture'||map.id===guide.id);
    const opening=guide.id==='teotihuacan' ? teotihuacanOpening() :
      guide.id==='calakmul' ? calakmulOpening() :
      guide.id==='chan-chan' ? chanChanOpening() :
      guide.id==='chavin' ? chavinOpening() :
      guide.id==='copan' ? copanOpening() :
      guide.id==='lanse-aux-meadows' ? lanseOpening() :
      guide.id==='lowry' ? lowryOpening() :
      guide.id==='monte-alban' ? monteAlbanOpening() :
      guide.id==='paquime' ? paquimeOpening() :
      guide.id==='salmon' ? salmonOpening() :
      guide.id==='san-agustin' ? sanAgustinOpening() :
      guide.id==='sand-canyon' ? sandCanyonOpening() :
      guide.id==='tierradentro' ? tierradentroOpening() :
      guide.id==='tiwanaku' ? tiwanakuOpening() :
      guide.id==='upano' ? upanoOpening() :
      guide.id==='northern-central-america' ? northernCentralAmericaOpening() :
      guide.id==='northwest-passage' ? northwestPassageOpening() :
      guide.id==='southern-ocean-routes' ? southernOceanOpening() :
      guide.id==='chaco-culture' ? chacoCultureOpening() :
      guide.id==='tulum' ? tulumOpening() :
      sitePlanOpening(guide.id,media)??siteMapOpening(guide.id,maps,content.sections);
    const chronologyOpening=siteChronologyOpening(guide.id);
    const incaRoads=guide.id==='inca-civilization'&&content.roadNetwork;
    const overviews: {id:string;title:string;html:string}[]=[];
    for(const map of maps){
      const asset=terrain.maps.find(m=>m.id===map.id);
      if(!asset || asset.bounds.some((n,i)=>Math.abs(n-map.bounds[i])>1e-8))throw Error('Unregistered terrain '+map.id);
      const bytes=await readFile('data/guide-terrain/'+asset.file);
      if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256)throw Error('Terrain hash mismatch '+map.id);
      const mapHTML=siteOverviewHTML(map).replace('</figcaption>',` Contours: ${asset.contourIntervalMeters} metres. <a href="../guide-terrain/${esc(asset.file)}" target="_blank" rel="noopener">Open ${asset.pixels[0].toLocaleString()} × ${asset.pixels[1].toLocaleString()} relief image</a> · <a href="../guide-terrain/sources.json">Map sources and resolution</a> · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain credits</a>.</figcaption>`);
      const mapQuality=`<p class="map-quality">${esc(map.scopeNote??'Mapped study area; wider exchange connections remain in the shared atlas.')}${asset.sampleSpacingMeters?' Terrain sampling ~'+asset.sampleSpacingMeters+' m at centre.':''}</p>`;
      overviews.push({id:map.id,title:map.title,html:mapHTML+mapQuality});
    }
    const related = guideConnectionsHTML(guide.id,connectionTargets,topics)+(['maya-centers','maya-culture','monte-alban','inca-civilization'].includes(guide.id)?'<section><h2>Read original Indigenous American texts</h2><p><a href="world-everyday-writing.html?region=americas#everyday-texts">Explore original writing beside English translations</a>: vessel labels, deliveries, property and irrigation, with pre-contact and colonial witnesses dated separately.</p></section>':'');
    const parent=guides.find(g=>g.id===guide.parentGuideId);
    const children=guides.filter(g=>g.parentGuideId===guide.id);
    const regionalNav=`${parent?`<p>Part of <a href="${esc(parent.id)}.html">${esc(parent.title)}</a>${parent.storyId?` · <a href="../#story/${esc(parent.storyId)}">Watch the regional movie ↗</a>`:''}</p>`:''}${children.length?`<section class="notice"><h2>Look closer at the places</h2><p>Explore each local history within this connected region.</p><ul>${children.map(g=>`<li><a href="${esc(g.id)}.html">${esc(g.title)}</a>${g.storyId?` · <a href="../#story/${esc(g.storyId)}">Contextual movie ↗</a>`:''}</li>`).join('')}</ul></section>`:''}`;
    const villagePlans = villageSections.get(guide.id) ?? '';
    const houseOpening=guide.id==='amaknak-bridge'?villagePlans:'';
    const section3d = site3DHTML(guide.id, site3d, media);
    const narrative = guideNarrativeHTML(guide.id,enrichment,media);
    const furtherReading = guideReadingHTML(guide.id,content.sources,enrichment);
    const sections=content.sections.map((s,i) => `<section id="section-${i}"><h2>${esc(s.heading)}</h2>${s.paragraphs.map(p => `<p>${esc(p.text)} ${links(p.sources)}</p>`).join('')}${s.rows.length?`<div class="table-scroll"><table><thead><tr>${(s.columns??(guide.kind==='route'?['Place / passage','Dates / season','History / conditions','Sources and interpretation']:['Site / structure','Dates and methods','Organization / architecture','Limits and sources'])).map(label=>`<th>${esc(label)}</th>`).join('')}</tr></thead><tbody>${s.rows.map((r,j)=>{
      const id=opening?.rowIds.get(i+'-'+j)??(incaRoads&&i===1&&r.name.startsWith('Huánuco Pampa:')?'huanuco-pampa':null);
      return `<tr${id?` id="${esc(id)}" class="guide-place-target" tabindex="-1"`:''}><th>${esc(r.name)}</th><td>${esc(r.dates)}</td><td>${esc(r.architecture)}</td><td>${esc(r.limits)}<p>${links(r.sources)}</p></td></tr>`;
    }).join('')}</tbody></table></div>`:''}</section>`).join('');
    const evidenceCards=rows.map(r=>`<article class="site-card"><h3>${esc(r.title)}</h3><p>${esc(r.review.summary)}</p><details><summary>Dates and evidence notes</summary><p><strong>Source dates:</strong> ${esc(r.time.original)}<br><strong>Dating method:</strong> ${esc(r.time.method)}</p><p>${esc(r.review.limitations)}</p></details><p><a href="../#review/${encodeURIComponent(r.id)}">Read the history &amp; sources ↗</a></p></article>`);
    const evidence=evidenceCards.length>8
      ? evidenceCards.slice(0,6).join('')+`<details class="guide-more-evidence"><summary>Show all ${evidenceCards.length} atlas records (${evidenceCards.length-6} more)</summary>${evidenceCards.slice(6).join('')}</details>`
      : evidenceCards.join('');
    const datedRows=rows.filter(r=>r.time.kind!=='unplaced'&&r.time.start!==null);
    const minY=datedRows.length?Math.max(-7238050,Math.min(...datedRows.map(r=>r.time.start!))):null;
    const maxY=datedRows.length?Math.min(1900,Math.max(...datedRows.map(r=>r.time.end??r.time.start!))):null;
    const exploreHref=minY!==null&&maxY!==null?`../#explore?from=${minY}&to=${maxY}&wrecks=${guide.kind==='route'?1:0}`:`../#explore?q=${encodeURIComponent(guide.title.split(':')[0])}&wrecks=${guide.kind==='route'?1:0}`;
    const isPacific=/pacific|polynesia|micronesia|melanesia|australia|hawai|rapa nui|new guinea|yap|marianas|tonga|samoa|fiji|aotearoa|tahiti|kuk|nan madol|palau|solomon|vanuatu/i.test(guide.region);
    const regionalHref=isPacific?'../#atlas/pacific':'../#movie';
    const crossLinks=`<section class="atlas-crosslinks" aria-label="Explore in interactive views"><h2>Explore in the interactive atlas</h2><p><a href="${exploreHref}">Open this era on global Explore ↗</a> · <a href="${regionalHref}">Open ${isPacific?'Pacific':'Americas'} atlas ↗</a> · <a href="../#physical">Climate, sea level &amp; ice-sheet context ↗</a></p></section>`;
    const chacoRoads=hasChacoRoadSheets(guide.id);
    const surveys=referenceMapsHTML(guide.id,referenceMaps);
    const leadMap=overviews.find(map=>map.id===guide.id)??overviews[0];
    const otherMaps=overviews.filter(map=>map!==leadMap);
    const detailedMaps=(leadMap?.html??'')+otherMaps.map(map=>`<details class="guide-more-maps"><summary>${esc(map.title)}</summary><div>${map.html}</div></details>`).join('');
    const terrainMaps=opening&&detailedMaps?`<section id="terrain-maps"><h2>Detailed terrain maps</h2>${detailedMaps}</section>`:detailedMaps;
    const geographyLabel=guide.kind==='culture'?'Culture overview':guide.kind==='route'?'Routes & conditions':'Sites & architecture';
    const priorityLinks=[
      ...(chacoRoads?[{id:'roads',label:'Chacoan roads'}]:[]),
      ...(incaRoads?[{id:'roads',label:'Qhapaq Ñan map'}]:[]),
      ...(chronologyOpening?[guide.id==='kuk'?{id:'kuk-chronology',label:'Kuk cultivation phases'}:guide.id==='maya-culture'?{id:'maya-chronology',label:'Maya chronology'}:{id:'mound-chronology',label:'Mound center timeline'}]:[]),
      ...(opening?[{id:'place-map',label:'Place map'}]:leadMap?[{id:`site-overview-${leadMap.id}-heading`,label:chacoRoads?'Canyon terrain':'Terrain map'}]:[]),
      ...(villagePlans?[{id:'village-plans',label:'Village plans'}]:[]),
      {id:'architecture',label:geographyLabel},
      ...(section3d?[{id:'model-3d',label:'3D views'}]:[]),
      ...(narrative?[{id:'historical-narrative',label:'History & photographs'}]:[]),
      {id:'evidence',label:'Atlas evidence'},
      {id:'sources',label:'Sources'},
      {id:'further-reading',label:'Further reading'},
    ];
    const chapterLinks=[
      ...otherMaps.map(map=>({id:`site-overview-${map.id}-heading`,label:map.title})),
      ...(surveys?[{id:'area-reference-maps',label:chacoRoads?'Road survey sheets':'Reference maps'}]:[]),
      ...(content.roadNetwork&&!chacoRoads&&!incaRoads?[{id:'roads',label:'Road-network map'}]:[]),
      ...content.sections.map((section,i)=>({id:`section-${i}`,label:section.heading})),
      ...(related?[{id:'related-dives',label:'Related dives'}]:[]),
      {id:'research',label:'Research source'},
    ];
    const roadSections=content.roadNetwork
      ? chacoRoads
        ? `<section id="roads" aria-labelledby="chaco-roads-heading"><h2 id="chaco-roads-heading">Chacoan roads</h2>
          <p><a href="chaco-3d/index.html#roads">Explore the roads in 3D ↗</a> · <a href="chaco-3d/index.html">Start at Pueblo Bonito ↗</a></p>
          <div id="chaco-explorer" tabindex="-1"><button type="button" style="background:#214847;color:white;padding:14px 22px;border-radius:6px;cursor:pointer">Explore in 3D · Canyon and roads</button></div>
          <script defer src="chaco-3d/open.js"></script>
          <p>These Bureau of Land Management surveys record individual road traces. Their continuity and use are still debated.</p>
          ${surveys}<details class="road-schematic"><summary>Great North Road schematic and source notes</summary>${roadMapHTML(content.roadNetwork,{corridor:true})}</details></section>`
        : incaRoads?incaRoadOpening(content.roadNetwork):`<div id="roads">${roadMapHTML(content.roadNetwork)}</div>`
      : '';
    const villageLeads=guide.id==='hovenweep-castle';
    const category=guide.topicId||guide.kind==='route'?'subjects':guide.kind==='culture'?'cultures':'places';
    const categoryTitle=category==='subjects'?'Subjects':category==='cultures'?'Cultures':'Places';
    const movieBtn=guide.topicId
      ? `<a class="guide-action-link" href="../#topic/${esc(guide.topicId)}">▶ Watch independent movie</a>`
      : guide.storyId ? `<a class="guide-action-link" href="../#story/${esc(guide.storyId)}">▶ Watch contextual movie</a>` : '';
    const actionBar=`<div class="guide-action-bar">${guide.kind==='site'?`<a class="guide-return-btn" data-atlas-return href="${regionalHref}">← Return to atlas</a>`:''}${movieBtn}</div>`;
    await writeFile(guide.href,shell(guide.title,`<p class="guide-crumb"><a href="../#dives">Deep dives</a> / <a href="../#dives/${category}">${categoryTitle}</a> / <span>${esc(guide.title)}</span></p>
      <div class="eyebrow">${esc(guide.region)}</div>
      <h1>${esc(guide.title)}</h1><p class="lead">${esc(content.intro ?? guide.description)}</p>${actionBar}
      ${houseOpening}${opening?opening.html+'\n      ':''}${chronologyOpening?chronologyOpening+'\n      ':''}${incaRoads?roadSections+'\n      ':''}${guideSectionNavigation(priorityLinks,chapterLinks)}
      ${chacoRoads?roadSections:''}${villageLeads?villagePlans:''}${terrainMaps}${chacoRoads?'':surveys}${villageLeads||houseOpening?'':villagePlans}
      ${regionalNav}${narrative}${section3d}${chacoRoads||incaRoads?'':roadSections}
      <div id="architecture">${sections}</div><section id="evidence"><h2>Places, finds and events on the map</h2>${evidence||'<p>The linked scholarly sources provide background. Map entries use evidence with qualified dates and locations.</p>'}</section>
      ${crossLinks}${related}${furtherReading}
      <section id="research"><h2>Research source</h2><p><a href="reports/${esc(review.id)}.html">Research source and access status ↗</a></p><p>${review.publication==='original-source-review'?'This guide uses original publications and institutional records.':'Consensus helped locate literature for this guide. Access to its research may require an account.'}</p></section>
      <section id="sources"><h2>Page sources</h2><ul>${content.sources.map(s=>`<li><a href="${esc(s.url)}">${esc(s.title)} ↗</a></li>`).join('')}</ul></section>`.replace(/^[ \t]+$/gm,''), '../', (villagePlans?villagePlanCSS:'')+(opening||houseOpening?siteMapOpeningCSS:'')+(chronologyOpening?siteChronologyOpeningCSS:'')+(incaRoads?incaRoadOpeningCSS:''), '#dives', {
      path:guide.href,
      description:truncateDescription(content.intro ?? guide.description),
      ogType:'article',
      about:guide.region,
      breadcrumbs:[
        {name:'The Spread of Peoples',url:`${APP_ORIGIN}/`},
        {name:'Deep Dives',url:`${APP_ORIGIN}/sites/index.html`},
        {name:guide.title,url:`${APP_ORIGIN}/${guide.href.replace(/^\/+/,'')}`},
      ],
    }));
  }
  await buildSourceAttributions((title,body,seo)=>shell(title,body,undefined,undefined,'#library',seo));
  const world=await buildWorldGuides(shell,connectionTargets,id=>site3DHTML(id,site3d,media));
  await writeFile('sites/guide-reuse.html',shell('Guide writing and image reuse',researchMarkdown(await readFile('docs/guide-reuse.md','utf8')),undefined,undefined,'#library',{
    path:'sites/guide-reuse.html',
    description:'How The Spread of Peoples writes deep-dive guides, checks primary sources, and handles third-party image reuse and licenses.',
    schemaType:'WebPage',
    breadcrumbs:[
      {name:'The Spread of Peoples',url:`${APP_ORIGIN}/`},
      {name:'Guide writing and image reuse',url:`${APP_ORIGIN}/sites/guide-reuse.html`},
    ],
  }));
  await writeFile('sites/index.html',shell('Place and culture guides',`<h1>Place and culture guides</h1><p><a href="../#dives">Browse all deep dives: Subjects, Places, Languages and Cultures</a></p><h2>Across the human atlases</h2><ul>${world.map(g=>`<li><a href="${g.id}.html">${esc(g.title)}</a></li>`).join('')}</ul>${['site','route','culture'].map(kind=>`<h2>${kind==='site'?'Places and complexes':kind==='route'?'Sea routes and maritime histories':'Cultures and civilizations'}</h2><ul>${guides.filter(g=>(g.kind??'site')===kind).map(g=>`<li><a href="${esc(g.id)}.html">${esc(g.title)}</a> — ${esc(g.region)}</li>`).join('')}</ul>`).join('')}`,'../','','#dives',{
    path:'sites/index.html',
    description:'Complete directory of source-linked archaeological, historical, maritime, cultural, and human-origins deep dives across five regional atlases.',
    ogType:'website',
    schemaType:'CollectionPage',
    breadcrumbs:[
      {name:'The Spread of Peoples',url:`${APP_ORIGIN}/`},
      {name:'Place and culture guides',url:`${APP_ORIGIN}/sites/index.html`},
    ],
  }));
}

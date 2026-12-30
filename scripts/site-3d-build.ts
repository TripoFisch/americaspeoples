import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import type { EvidenceRecord } from '../src/model';
import {
  guideImageHTML,
  guideImageCaptionHTML,
  htmlEscape as esc,
  safeSourceURL,
  type GuideMedia,
  type GuideSource,
} from './guide-enrichment';

export type Site3DClassification =
  | 'observed-survey'
  | 'observed-photogrammetry'
  | 'survey-derived-reconstruction'
  | 'interpretive-reconstruction';

export interface Site3DAnnotation {
  id: string;
  label: string;
  overviewLabel?: string;
  detail?: { mediaId: string; heading: string; note: string; paper: string; doi: string };
  recordId?: string;
  position: [number, number, number];
  dates?: string;
  summary?: string;
  camera?: { position: [number, number, number]; target: [number, number, number]; minAspect?: number };
}

export interface Site3DExternalSurvey {
  title: string;
  creator: string;
  url: string;
  note: string;
}

export interface Site3DVariantRef {
  id: string;
  shortLabel: string;
}

export interface Site3DModel {
  id: string;
  guideIds: string[];
  siteRecordId: string;
  title: string;
  classification: Site3DClassification;
  classificationLabel: string;
  file: string;
  format: 'glb';
  bytes: number;
  sha256: string;
  vertexCount: number;
  triangleCount: number;
  scaleNote: string;
  variants?: Site3DVariantRef[];
  provenance: {
    creator: string;
    creatorUrl?: string;
    captureDate: string;
    publicationDate?: string;
    method: string;
    processing?: string;
    revision: number;
    sourcePage: string;
    sourceUrl?: string;
    citations: GuideSource[];
  };
  license: {
    name: string;
    url: string;
    evidence: string;
    projectLicenseApplies: boolean;
  };
  fallback: {
    mediaId: string;
    alt: string;
    summary: string;
    spatialNotes: string;
  };
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    fovDeg: number;
  };
  annotations: Site3DAnnotation[];
  initialFocus?: string;
  relatedExternalSurveys?: Site3DExternalSurvey[];
}

export interface Site3DManifest {
  version: number;
  models: Site3DModel[];
}

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const GLB_FILE = /^[a-z0-9-]+\.glb$/;
const MAX_GLB_BYTES = 15_000_000;
const VALID_CLASSIFICATIONS = new Set<Site3DClassification>([
  'observed-survey',
  'observed-photogrammetry',
  'survey-derived-reconstruction',
  'interpretive-reconstruction',
]);
const hasText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

function checkSafeHttps(url: string, context: string): void {
  if (!hasText(url) || !/^https:\/\//i.test(url)) {
    throw new Error(`Unsafe 3D provenance URL (${context}): ${url}`);
  }
  safeSourceURL(url);
}

export async function validateSite3DManifest(
  manifest: Site3DManifest,
  media: GuideMedia,
  records: readonly Pick<EvidenceRecord, 'id'>[],
  baseDir = 'data/site-3d/',
  worldRecords: readonly Pick<EvidenceRecord, 'id'>[] = [],
): Promise<void> {
  if (!manifest || !Array.isArray(manifest.models)) {
    throw new Error('Invalid site-3d-models manifest');
  }
  const mediaIds = new Set(media.images.map((m) => m.id));
  const recordIds = new Set(records.map((r) => r.id));
  const siteRecordIds = new Set([...recordIds, ...worldRecords.map((r) => r.id)]);
  const seenIds = new Set<string>();

  for (const model of manifest.models) {
    if (!model || !hasText(model.id) || !SLUG.test(model.id)) {
      throw new Error('Invalid 3D model id: ' + model?.id);
    }
    if (seenIds.has(model.id)) throw new Error('Duplicate 3D model id: ' + model.id);
    seenIds.add(model.id);

    if (!GLB_FILE.test(model.file) || model.format !== 'glb') {
      throw new Error('Invalid 3D model filename or format: ' + model.file);
    }
    if (!VALID_CLASSIFICATIONS.has(model.classification) || !hasText(model.classificationLabel)) {
      throw new Error('Invalid 3D classification: ' + model.id);
    }
    if (!Array.isArray(model.guideIds) || !model.guideIds.length) {
      throw new Error('3D model requires at least one guideId: ' + model.id);
    }
    if (!siteRecordIds.has(model.siteRecordId)) {
      throw new Error(`Unknown siteRecordId ${model.siteRecordId} in 3D model ${model.id}`);
    }
    if (!Number.isSafeInteger(model.bytes) || model.bytes <= 0 || model.bytes > MAX_GLB_BYTES) {
      throw new Error('Invalid 3D file byte size: ' + model.id);
    }

    const bytes = await readFile(baseDir + model.file);
    if (bytes.length !== model.bytes) {
      throw new Error(`3D byte count mismatch for ${model.id}: expected ${model.bytes}, got ${bytes.length}`);
    }
    const sha = createHash('sha256').update(bytes).digest('hex');
    if (sha !== model.sha256) {
      throw new Error(`3D SHA-256 mismatch for ${model.id}`);
    }
    if (bytes.length < 20 || bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2) {
      throw new Error(`Invalid glTF 2.0 binary header for ${model.id}`);
    }

    const p = model.provenance;
    if (!p || !hasText(p.creator) || !hasText(p.captureDate) || !hasText(p.method) || !Number.isSafeInteger(p.revision) || p.revision < 1) {
      throw new Error('Incomplete 3D provenance metadata: ' + model.id);
    }
    checkSafeHttps(p.sourcePage, model.id + ' sourcePage');
    if (p.creatorUrl) checkSafeHttps(p.creatorUrl, model.id + ' creatorUrl');
    if (p.sourceUrl) checkSafeHttps(p.sourceUrl, model.id + ' sourceUrl');
    if (!Array.isArray(p.citations) || !p.citations.length) {
      throw new Error('3D model requires citations: ' + model.id);
    }
    for (const c of p.citations) {
      if (!c || !hasText(c.title)) throw new Error('Citation missing title in ' + model.id);
      checkSafeHttps(c.url, model.id + ' citation');
    }

    if (!model.license || !hasText(model.license.name) || !hasText(model.license.evidence) || model.license.projectLicenseApplies !== false) {
      throw new Error('Invalid 3D license metadata: ' + model.id);
    }
    checkSafeHttps(model.license.url, model.id + ' license.url');

    if (!model.fallback || !mediaIds.has(model.fallback.mediaId) || !hasText(model.fallback.summary)) {
      throw new Error('3D model requires verified fallback image in guide-media: ' + model.id);
    }

    if (model.initialFocus && !model.annotations.some(a=>a.id===model.initialFocus && a.camera)) {
      throw new Error(`Unknown initial 3D focus in ${model.id}`);
    }
    for (const ann of model.annotations) {
      if (!ann || !hasText(ann.id) || !hasText(ann.label) || (ann.recordId === undefined ? !ann.camera : !recordIds.has(ann.recordId))) {
        throw new Error(`Invalid 3D annotation in ${model.id}: ${ann?.recordId}`);
      }
      if (ann.detail && (!mediaIds.has(ann.detail.mediaId) || !hasText(ann.detail.heading) ||
          !hasText(ann.detail.note) || !hasText(ann.detail.paper) || !ann.detail.doi.startsWith('10.'))) {
        throw new Error('Invalid detail for ' + ann.id);
      }
      const aspect = ann.camera?.minAspect;
      if (aspect !== undefined && (!Number.isFinite(aspect) || aspect <= 0)) {
        throw new Error(`Invalid camera aspect in ${model.id}: ${ann.id}`);
      }
      if (!Array.isArray(ann.position) || ann.position.length !== 3 || !ann.position.every(Number.isFinite)) {
        throw new Error(`Invalid 3D annotation coordinates in ${model.id}: ${ann.id}`);
      }
    }
    for (const ext of model.relatedExternalSurveys ?? []) {
      checkSafeHttps(ext.url, model.id + ' relatedExternalSurvey');
    }
  }
  const allIds = new Set(manifest.models.map((m) => m.id));
  for (const model of manifest.models) {
    for (const v of model.variants ?? []) {
      if (!v || !allIds.has(v.id) || !hasText(v.shortLabel)) {
        throw new Error(`Invalid 3D variant ${v?.id} in ${model.id}`);
      }
    }
  }
}

export async function copySite3DModels(manifest: Site3DManifest): Promise<void> {
  await mkdir('sites/models', { recursive: true });
  for (const model of manifest.models) {
    await copyFile('data/site-3d/' + model.file, 'sites/models/' + model.file);
  }
  await writeFile('sites/models/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
}

function formatMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

export function site3DHTML(
  guideId: string,
  manifest: Site3DManifest,
  media: GuideMedia,
): string {
  const guideModels = manifest.models.filter((m) => m.guideIds.includes(guideId));
  if (!guideModels.length) return '';

  const byId = new Map(manifest.models.map((m) => [m.id, m]));
  // Any model paired as a secondary variant of another card on this guide is rendered inside that card's switcher.
  const secondaryVariantIds = new Set<string>();
  for (const m of guideModels) {
    for (const v of m.variants ?? []) {
      if (v.id !== m.id && guideModels.some((gm) => gm.id === v.id)) {
        secondaryVariantIds.add(v.id);
      }
    }
  }
  const primaryModels = guideModels.filter((m) => !secondaryVariantIds.has(m.id));

  const cards = primaryModels
    .map((m) => {
      const fallbackImage = media.images.find((img) => img.id === m.fallback.mediaId);
      if (!fallbackImage) throw new Error('Missing fallback media for 3D model: ' + m.id);
      const isObserved = m.classification.startsWith('observed-');
      const badgeClass = isObserved ? 'site-3d-badge-observed' : 'site-3d-badge-reconstruction';

      const variantModels = (m.variants ?? [])
        .map((v) => {
          const vm = byId.get(v.id);
          return vm ? { ref: v, model: vm } : null;
        })
        .filter((item): item is { ref: Site3DVariantRef; model: Site3DModel } => item !== null);

      const details = m.annotations.flatMap(a => {
        if (!a.detail) return [];
        const photo = media.images.find(img => img.id === a.detail!.mediaId);
        if (!photo) throw new Error('Missing detail photo for ' + a.id);
        const {heading, note, paper, doi} = a.detail;
        return [`<dialog class="site-photo-detail" data-detail-id="${esc(a.id)}" aria-label="${esc(heading)}">
          <header><strong>${esc(heading)}</strong>
            <button type="button" data-magnify aria-pressed="false">Enlarge</button>
            <form method="dialog"><button autofocus>Close</button></form>
          </header>
          <div class="detail-scroll" tabindex="0" aria-label="Photograph. Use arrow keys to scroll when enlarged.">
            <img data-photo="guide-media/${esc(photo.file)}" alt="${esc(photo.alt)}">
          </div>
          <div class="detail-copy"><p>${esc(note)} <a href="https://doi.org/${esc(doi)}">${esc(paper)}</a></p>
          <small>Photograph · <a href="${esc(photo.sourcePage)}">${esc(photo.creator)}</a> · <a href="${esc(photo.licenseUrl)}">${esc(photo.license)}</a> · <a href="${esc(photo.sourceUrl)}">Open image</a></small></div>
        </dialog>`];
      }).join('');
      const photoButtons = m.annotations.filter(a=>a.detail).map(a =>
        `<button type="button" data-photo-open="${esc(a.id)}" aria-haspopup="dialog">＋ ${esc(a.detail!.heading)}</button>`).join('');
      const viewerConfig = JSON.stringify({
        id: m.id,
        title: m.title,
        src: 'models/' + m.file,
        bytes: m.bytes,
        classificationLabel: m.classificationLabel,
        isObserved,
        camera: m.camera,
        annotations: m.annotations,
        initialFocus: m.initialFocus,
        variants: variantModels.map(({ ref, model: vm }) => ({
          id: vm.id,
          shortLabel: ref.shortLabel,
          title: vm.title,
          src: 'models/' + vm.file,
          bytes: vm.bytes,
          classificationLabel: vm.classificationLabel,
          isObserved: vm.classification.startsWith('observed-'),
        })),
      }).replace(/</g, '\\u003c');

      const variantSwitcherHTML =
        variantModels.length > 1
          ? `<div class="site-3d-variants" data-3d-variants role="group" aria-label="Switch 3D view layer">${variantModels
              .map(
                ({ ref, model: vm }, idx) =>
                  `<button type="button" class="site-3d-variant-btn${vm.classification.startsWith('observed-') ? '' : ' is-reconstruction'}" data-3d-variant="${esc(vm.id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${esc(ref.shortLabel)} <small>(${formatMB(vm.bytes)})</small></button>`,
              )
              .join('')}</div>`
          : '';

      const focusSelectHTML = m.annotations.length
        ? `<label class="site-3d-focus-wrap"><span>Fly to</span><select class="site-3d-focus-select" data-3d-focus aria-label="Focus camera on structure"><option value="__overview__">Full site overview</option>${m.annotations
            .map((a) => `<option value="${esc(a.id)}">${esc(a.label)}</option>`)
            .join('')}</select></label>`
        : '';

      const allCitations = new Map<string, GuideSource>();
      for (const srcModel of variantModels.length ? variantModels.map((v) => v.model) : [m]) {
        for (const c of srcModel.provenance.citations) {
          if (!allCitations.has(c.url)) allCitations.set(c.url, c);
        }
      }
      const citationsHTML = [...allCitations.values()]
        .map((c) => `<li><a href="${safeSourceURL(c.url)}" target="_blank" rel="noopener">${esc(c.title)} ↗</a></li>`)
        .join('');

      const variantNotesHTML =
        variantModels.length > 1
          ? `<details class="site-3d-variants-meta"><summary>Included 3D layers &amp; provenance (${variantModels.length})</summary><ul>${variantModels
              .map(
                ({ ref, model: vm }) =>
                  `<li><strong>${esc(ref.shortLabel)}</strong> — ${esc(vm.classificationLabel)}. ${esc(vm.provenance.creator)} (${esc(vm.provenance.captureDate)}). ${esc(vm.provenance.method)} (${formatMB(vm.bytes)}, ${vm.triangleCount.toLocaleString()} tris; <a href="${safeSourceURL(vm.license.url)}" target="_blank" rel="noopener">${esc(vm.license.name)} ↗</a>)</li>`,
              )
              .join('')}</ul></details>`
          : '';

      const annotationsHTML = m.annotations.length
        ? `<details class="site-3d-structures"><summary>Structures anchored in this 3D scene (${m.annotations.length})</summary><ul>${m.annotations
            .map(
              (a) =>
                `<li>${a.recordId ? `<a href="../#review/${encodeURIComponent(a.recordId)}">${esc(a.label)}</a>` : esc(a.label)}${a.dates ? ` · <span>${esc(a.dates)}</span>` : ''}${a.summary ? ` — ${esc(a.summary)}` : ''}</li>`,
            )
            .join('')}</ul></details>`
        : '';

      const externalHTML = m.relatedExternalSurveys?.length
        ? `<details class="site-3d-external"><summary>Additional external 3D surveys (not bundled)</summary><ul>${m.relatedExternalSurveys
            .map(
              (s) =>
                `<li><a href="${safeSourceURL(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a> — ${esc(s.creator)}. ${esc(s.note)}</li>`,
            )
            .join('')}</ul></details>`
        : '';

      return `<article class="site-3d-card" data-site-3d="${esc(m.id)}">
  <script type="application/json" data-site-3d-config>${viewerConfig}</script>
  <div class="site-3d-header">
    <span class="site-3d-badge ${badgeClass}" data-3d-badge>${esc(m.classificationLabel)}</span>
    <h3 data-3d-title>${esc(m.title)}</h3>
    <p class="site-3d-meta">Creator: ${m.provenance.creatorUrl ? `<a href="${safeSourceURL(m.provenance.creatorUrl)}" target="_blank" rel="noopener">${esc(m.provenance.creator)} ↗</a>` : esc(m.provenance.creator)} · Capture: ${esc(m.provenance.captureDate)} · Revision ${m.provenance.revision}</p>
  </div>
  <div class="site-3d-controls-bar">
    <button type="button" class="site-3d-load-btn" data-load-3d>Load 3D model (${formatMB(m.bytes)})</button>
    <button type="button" data-cancel-3d hidden>Cancel download</button>
    <button type="button" data-unload-3d hidden>Close 3D view</button>
    ${variantSwitcherHTML}
    <p class="site-3d-status" data-3d-status role="status" aria-live="polite"></p>
  </div>
  <div class="site-3d-toolbar" data-3d-toolbar role="group" aria-label="3D view controls" hidden>
    <button type="button" data-3d-action="left" aria-label="Rotate left">↺ Left</button>
    <button type="button" data-3d-action="right" aria-label="Rotate right">↻ Right</button>
    <button type="button" data-3d-action="up" aria-label="Tilt up">↑ Tilt up</button>
    <button type="button" data-3d-action="down" aria-label="Tilt down">↓ Tilt down</button>
    <button type="button" data-3d-action="in" aria-label="Zoom in">+</button>
    <button type="button" data-3d-action="out" aria-label="Zoom out">−</button>
    ${focusSelectHTML}
    ${photoButtons}
    <button type="button" data-3d-action="labels">Hide labels</button>
    <button type="button" data-3d-action="reset">Reset view</button>
    <button type="button" data-3d-action="fullscreen">Full screen</button>
  </div>
  ${details}
  <div class="site-3d-stage" data-3d-stage hidden>
    <canvas class="site-3d-canvas" data-3d-canvas tabindex="0" aria-label="${esc(m.title)} interactive 3D terrain. Use arrow keys to orbit, plus and minus to zoom, R to reset, L to toggle structure labels."></canvas>
    <div class="site-3d-pins" data-3d-pins aria-label="3D structure labels"></div>
  </div>
  <figure class="site-3d-fallback" data-3d-fallback>
    ${guideImageHTML(fallbackImage, 'site-3d-fallback-img')}
    ${guideImageCaptionHTML(fallbackImage)}
  </figure>
  <details class="site-3d-provenance-drawer"><summary>Model details, scale &amp; license (${formatMB(m.bytes)} · ${m.triangleCount.toLocaleString()} tris · ${esc(m.license.name)})</summary>
  <dl class="site-3d-provenance">
    <div><dt>Classification</dt><dd>${esc(m.classificationLabel)}</dd></div>
    <div><dt>Creator &amp; capture</dt><dd>${esc(m.provenance.creator)} (${esc(m.provenance.captureDate)}${m.provenance.publicationDate ? `, published ${esc(m.provenance.publicationDate)}` : ''})</dd></div>
    <div><dt>Method &amp; scale</dt><dd>${esc(m.provenance.method)} ${esc(m.scaleNote)}</dd></div>
    <div><dt>Mesh</dt><dd>glTF 2.0 binary (${formatMB(m.bytes)}, ${m.vertexCount.toLocaleString()} vertices, ${m.triangleCount.toLocaleString()} triangles) · Rev ${m.provenance.revision}</dd></div>
    <div><dt>License</dt><dd><a href="${safeSourceURL(m.license.url)}" target="_blank" rel="noopener">${esc(m.license.name)} ↗</a> — ${esc(m.license.evidence)}</dd></div>
  </dl></details>
  ${variantNotesHTML}
  ${annotationsHTML}
  <details class="site-3d-citations"><summary>3D model provenance &amp; citations (${allCitations.size})</summary><ul>${citationsHTML}</ul></details>
  ${externalHTML}
</article>`;
    })
    .join('');

  return `<section id="model-3d" class="site-3d-section" aria-labelledby="model-3d-heading">
  <style>.site-pin-leader{position:absolute;width:1px;background:#ffe0a0;box-shadow:0 0 2px #121d1a;pointer-events:none} .site-pin-leader::after{content: '' ;position:absolute;bottom:-3px;left:-3px;width:5px;height:5px;border-radius:50%;background:#ffdf93;border:1px solid #24372d} .site-pin-leader.anchor-top::after{bottom:auto;top:-3px} .site-3d-card .photo-pin,.site-3d-toolbar [data-photo-open]{background:#ffdf93;color:#231c12;border:1px solid #79571d;cursor:pointer}
.site-3d-card .photo-pin:hover{background:#fff4ca;color:#231c12}
.site-photo-detail{width:min(1050px,94vw);max-height:94dvh;border:0;border-radius:10px;padding:0;color:#f7f3e9;background:#152322;box-shadow:0 12px 70px #0007}
.site-photo-detail::backdrop{background:#081412cb}
.site-photo-detail header{display:flex;align-items:center;gap:8px;padding:10px 14px;position:sticky;top:0;background:#152322;z-index:1;flex-wrap:wrap}
.site-photo-detail strong{margin-right:auto}
.site-photo-detail button{font:600 14px system-ui;min-height:34px;background:#fff3d5;color:#152322;border:0;border-radius:4px;padding:6px 12px;cursor:pointer}
.site-photo-detail .detail-scroll{height:min(62dvh,740px);overflow:auto;background:#091210;overscroll-behavior:contain}
.site-photo-detail .detail-scroll img{display:block;margin:auto;height:100%;max-width:100%;width:auto;object-fit:contain;cursor:zoom-in;border-radius:0}
.site-photo-detail.enlarged .detail-scroll img{max-width:none;max-height:none;width:max(140%,1050px);height:auto;cursor:zoom-out}
.site-photo-detail .detail-copy{font:15px/1.5 system-ui;padding:12px 16px}
.site-photo-detail .detail-copy p{margin:0 0 7px;color:inherit}
.site-photo-detail .detail-copy a{color:#ffdf93;text-decoration:underline}
</style>
  <h2 id="model-3d-heading">3D Survey &amp; Reconstruction</h2>
  ${cards}
</section>`;
}

export const site3DCSS = `
.site-3d-section{margin:2rem 0;padding:1.25rem;background:#F2F6F8;border:1px solid #8E99A0;border-radius:8px}
.site-3d-section>h2{margin-top:0}
.site-3d-card{background:#F2F6F8;border:1px solid #B4BEC4;border-radius:8px;padding:1.1rem;margin-top:1rem}
.site-3d-header h3{margin:.4rem 0 .25rem}
.site-3d-meta{margin:0 0 .8rem;font-size:.9rem;color:#525D64}
.site-3d-badge{display:inline-block;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding:3px 9px;border-radius:4px}
.site-3d-badge-observed{background:#DCEBDD;color:#244D26;border:1px solid #72B273}
.site-3d-badge-reconstruction{background:#F2F6F8;color:#A63108;border:1px solid #D4501E}
.site-3d-controls-bar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-bottom:.85rem}
.site-3d-load-btn{font:700 14px system-ui,sans-serif;min-height:40px;padding:8px 16px;background:#244D26;color:#F2F6F8;border:1px solid #10171A;border-radius:6px;cursor:pointer}
.site-3d-load-btn:hover:not(:disabled){background:#3B783D}
.site-3d-load-btn:disabled{opacity:.65;cursor:wait}
.site-3d-controls-bar button:not(.site-3d-load-btn):not(.site-3d-variant-btn){font:600 14px system-ui,sans-serif;min-height:38px;padding:7px 12px;background:#E3E8EB;color:#10171A;border:1px solid #8E99A0;border-radius:5px;cursor:pointer}
.site-3d-variants{display:inline-flex;flex-wrap:wrap;gap:0;border:1px solid #8E99A0;border-radius:6px;overflow:hidden;background:#E3E8EB}
.site-3d-variant-btn{font:600 13px system-ui,sans-serif;min-height:38px;padding:6px 11px;background:#E3E8EB;color:#10171A;border:0;border-right:1px solid #B4BEC4;cursor:pointer;white-space:nowrap}
.site-3d-variant-btn:last-child{border-right:0}
.site-3d-variant-btn small{font-weight:500;opacity:.8}
.site-3d-variant-btn[aria-pressed="true"]{background:#244D26;color:#F2F6F8}
.site-3d-variant-btn.is-reconstruction[aria-pressed="true"]{background:#A63108;color:#F2F6F8}
.site-3d-variant-btn:disabled{opacity:.65;cursor:wait}
.site-3d-focus-wrap{display:inline-flex;align-items:center;gap:5px;font:600 12px system-ui,sans-serif;color:#E3E8EB;margin-left:2px}
.site-3d-focus-select{font:600 13px system-ui,sans-serif;min-height:34px;padding:4px 8px;background:#F2F6F8;color:#10171A;border:1px solid #8E99A0;border-radius:4px;cursor:pointer}
.site-3d-variants-meta{margin-top:.7rem;font-size:.9rem}
.site-3d-variants-meta ul{margin:.4rem 0 0;padding-left:1.25rem}
.site-3d-variants-meta li{margin:.35rem 0}
.site-3d-status{margin:0;font-size:.88rem;color:#525D64}
.site-3d-toolbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#10171A;color:#F2F6F8;border-radius:6px 6px 0 0}
.site-3d-toolbar[hidden],.site-3d-stage[hidden],.site-3d-fallback[hidden]{display:none!important}
.site-3d-toolbar button{font:600 13px system-ui,sans-serif;min-height:34px;padding:5px 10px;background:#F2F6F8;color:#10171A;border:1px solid #8E99A0;border-radius:4px;cursor:pointer}
.site-3d-stage{position:relative;width:100%;height:min(64vh,520px);background:#E3E8EB;border:1px solid #10171A;border-top:0;border-radius:0 0 6px 6px;overflow:hidden}
.site-3d-card:fullscreen{display:flex;flex-direction:column;height:100vh;width:100vw;padding:12px;overflow:auto;border-radius:0}
.site-3d-card:fullscreen .site-3d-stage{flex:1;height:auto;min-height:360px}
.site-3d-canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.site-3d-canvas:active{cursor:grabbing}
.site-3d-pins{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.site-3d-pin{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;background:rgba(16,23,26,.88);color:#F2F6F8;font-size:12px;font-weight:600;line-height:1.2;padding:3px 7px;border-radius:4px;border:1px solid #72B273;text-decoration:none;white-space:nowrap}
.site-3d-pin:hover,.site-3d-pin:focus-visible{background:#244D26;color:#F2F6F8}
.site-3d-fallback{margin:0;background:#F2F6F8;border:1px solid #CFD6DA;border-radius:6px;overflow:hidden}
.site-3d-fallback img{display:block;width:100%;height:auto;max-height:460px;object-fit:contain;background:#E3E8EB}
.site-3d-fallback figcaption,.site-3d-fallback-note{padding:.6rem 1rem;margin:0;font-size:.9rem}
.site-3d-fallback-note{border-top:1px solid #CFD6DA;background:#F2F6F8;color:#525D64}
.site-3d-provenance{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:.7rem 1.2rem;margin:1rem 0 0;padding:.9rem 1rem;background:#F2F6F8;border:1px solid #CFD6DA;border-radius:6px;font-size:.88rem}
.site-3d-provenance dt{font-weight:700;color:#10171A}
.site-3d-provenance dd{margin:.15rem 0 0;color:#525D64}
.guide-return-bar{display:inline-flex;align-items:center;gap:8px;margin:.4rem 0 .8rem;padding:6px 12px;background:#DCEBDD;border:1px solid #72B273;border-radius:6px;font-size:.92rem;font-weight:600}
`;

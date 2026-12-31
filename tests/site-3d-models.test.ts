import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { dataset } from '../src/published-data';
import { siteGuides } from '../src/site-guides';
import { guidesWith3DModels } from '../src/deep-dives';
import angkorEvidence from '../data/world/southeast-asia-temples-monasteries.json';
import europeEvidence from '../data/world/holocene-europe.json';
import precinct from '../data/angkor-wat-precinct.json';
import { angkorPrecinctHTML } from '../scripts/angkor-precinct';
import type { GuideMedia } from '../scripts/guide-enrichment';
import {
  site3DHTML,
  validateSite3DManifest,
  type Site3DManifest,
} from '../scripts/site-3d-build';

const manifest = JSON.parse(
  await readFile('data/site-3d-models.json', 'utf8'),
) as Site3DManifest;
const media = JSON.parse(
  await readFile('data/guide-media/manifest.json', 'utf8'),
) as GuideMedia;

test('Machu Picchu opens on the ridge and connects the six mapped landmarks to one model', async () => {
  const scene = manifest.models.find(m => m.id === 'machu-picchu-ridge')!;
  assert.ok(guidesWith3DModels.has('machu-picchu'));
  assert.equal(scene.classification, 'interpretive-reconstruction');
  assert.equal(scene.initialFocus, 'ridge');
  const html = site3DHTML('machu-picchu', manifest, media);
  assert.equal(html.match(/data-site-3d="/g)?.length, 1);
  assert.match(html, /machu-picchu-landscape\.jpg/);
  assert.match(html, /machu-picchu-ridge\.glb/);
  const guide = await readFile('sites/machu-picchu.html', 'utf8');
  const links = [...guide.matchAll(/data-camera-link="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(links, ['gate', 'sun', 'plaza', 'intiwatana', 'condor', 'mirrors']);
  for (const id of [...links, 'main-temple', 'windows', 'royal', 'guardhouse', 'storehouses', 'east', 'quarry', 'ridge']) {
    assert.ok(scene.annotations.find(a => a.id === id)?.camera, id);
    assert.ok(html.includes('<option value="' + id + '">'), id);
  }
});

test('Angkor Wat loads the precinct structures in one interpretive model', () => {
  const html = site3DHTML('world-angkor-wat', manifest, media);
  assert.deepEqual([...html.matchAll(/data-site-3d="([^"]+)"/g)].map(match => match[1]), ['angkor-wat-southern-outer-library']);
  assert.match(html, /Interpretive 3D study/);
  assert.match(html, /angkor-wat-southern-outer-library\.glb/);
  assert.match(html, /angkor-outer-library-9\.jpg/);
  assert.match(html, /<option value="southern-outer-library">Southern outer library<\/option>/);
  assert.ok(html.includes('<option value="northern-outer-library">Northern outer library</option>'));
  assert.ok(html.includes('<option value="west-gate">Western entrance gate</option>'));
  assert.ok(html.includes('<option value="outer-libraries">Both outer libraries</option>'));
  assert.doesNotMatch(html, /#review\/undefined/);
});

test('Angkor precinct links resolve to cameras for all mapped buildings', () => {
  const model = manifest.models.find(m => m.guideIds.includes('world-angkor-wat'))!;
  const links = angkorPrecinctHTML();
  const views = new Set(model.annotations.filter(a => a.camera).map(a => a.id));
  assert.equal(views.size,model.annotations.length);
  for (const match of links.matchAll(/data-camera-link="([^"]+)"/g)) {
    assert.ok(views.has(match[1]),match[1]);
  }
  for (const {id} of precinct.features.filter(f => f.layer === 'footprint')) {
    assert.ok(links.includes('data-precinct-footprint="' + id + '" class="angkor-footprint angkor-modeled"'),id);
  }
});

test('Angkor structure camera targets have raised masonry in the shared mesh', async () => {
  const model = manifest.models.find(m => m.guideIds.includes('world-angkor-wat'))!;
  const bytes = await readFile('data/site-3d/' + model.file);
  const end = 20 + bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.subarray(20, end).toString());
  const heights = new Map<string,number>();
  for (const primitive of gltf.meshes[0].primitives) {
    const positions = gltf.accessors[primitive.attributes.POSITION];
    if (!positions.name?.startsWith('Temple · ')) continue;
    const id = positions.name.split(' · ')[1];
    const start = end + 8 + gltf.bufferViews[positions.bufferView].byteOffset;
    let top = heights.get(id) ?? 0;
    for (let i=start; i<start+positions.count*12; i+=12) top=Math.max(top,bytes.readFloatLE(i+4));
    heights.set(id,top);
  }
  assert.equal(heights.get('central-tower'),62);
  for (const dir of ['northwest','northeast','southwest','southeast']) {
    const height = heights.get(dir+'-tower')!;
    assert.ok(height > 40 && height < 62,dir);
  }
  for (const id of ['middle-gallery','north-upper-library','south-upper-library','central-gallery','perimeter',
    'north-gate','south-gate','east-gate','chey-non-stupa','northern-pagoda','southern-pagoda',
    'north-pagoda-east-stupa','north-pagoda-west-stupa']) {
    assert.ok(heights.get(id)! >= 4,id);
  }
  // Each passage must have a roof and a clear east-west line through the masonry.
  const passages = [-144, -67.3, -35, -2.9, 70.8];
  const covered = new Set<number>();
  for (const primitive of gltf.meshes[0].primitives) {
    const positions = gltf.accessors[primitive.attributes.POSITION];
    if (!positions.name?.startsWith('Western entrance gate')) continue;
    const start = end + 8 + gltf.bufferViews[positions.bufferView].byteOffset;
    for (let i = start; i < start + positions.count * 12; i += 36) {
      const ys = [4,16,28].map(offset => bytes.readFloatLE(i + offset));
      const zs = [8,20,32].map(offset => bytes.readFloatLE(i + offset));
      for (const z of passages) {
        if (Math.min(...zs) > z || Math.max(...zs) < z) continue;
        assert.ok(Math.max(...ys) < 3 || Math.min(...ys) > 3, `Blocked passage at ${z}`);
        if (Math.min(...ys) > 6) covered.add(z);
      }
    }
  }
  assert.equal(covered.size, passages.length);
  for (const id of ['western-temple-pavilion', 'southwest-gallery', 'terrace-of-honor', 'cruciform-galleries', 'west-gate', 'northern-outer-library', 'southern-outer-library', 'northern-inner-library', 'southern-inner-library']) {
    const [x,,z] = model.annotations.find(a => a.id === id)!.camera!.target;
    let raised = 0;
    for (const primitive of gltf.meshes[0].primitives) {
      const positions = gltf.accessors[primitive.attributes.POSITION];
      const start = end + 8 + gltf.bufferViews[positions.bufferView].byteOffset;
      for (let i = start; i < start + positions.count * 12; i += 12) {
        if (Math.abs(bytes.readFloatLE(i) - x) < 20 && Math.abs(bytes.readFloatLE(i+8) - z) < 15
            && bytes.readFloatLE(i+4) > (id === 'terrace-of-honor' ? 3.8 : 5)) raised++;
      }
    }
    assert.ok(raised > 100, id);
  }
});

test('site-3d-models manifest validates against actual GLB, guide-media, and published records', async () => {
  await validateSite3DManifest(manifest, media, dataset.records, undefined, [
    ...angkorEvidence.evidence, ...europeEvidence.evidence,
  ]);
  assert.ok(manifest.models.length >= 1);
  const model = manifest.models.find((m) => m.id === 'hovenweep-little-ruin-canyon-lidar');
  assert.ok(model, 'Hovenweep LiDAR model must be registered');
  assert.equal(model.classification, 'observed-survey');
  assert.equal(model.license.projectLicenseApplies, false);
  for (const gid of model.guideIds) {
    assert.ok(siteGuides.some((g) => g.id === gid), `Missing guide ${gid}`);
  }
});

test('Hovenweep LiDAR GLB has valid glTF 2.0 binary structure and finite metric bounds', async () => {
  const glb = await readFile('data/site-3d/hovenweep-little-ruin-canyon-lidar.glb');
  assert.equal(glb.readUInt32LE(0), 0x46546c67);
  assert.equal(glb.readUInt32LE(4), 2);
  assert.equal(glb.readUInt32LE(8), glb.length);
  const jsonLen = glb.readUInt32LE(12);
  assert.equal(glb.readUInt32LE(16), 0x4e4f534a);
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
  const posAcc = gltf.accessors[gltf.meshes[0].primitives[0].attributes.POSITION];
  assert.equal(posAcc.type, 'VEC3');
  assert.ok(posAcc.count > 10000);
  assert.ok(posAcc.max[0] > posAcc.min[0]);
  assert.ok(posAcc.max[1] > posAcc.min[1]);
  assert.ok(posAcc.max[2] > posAcc.min[2]);
  assert.ok(gltf.meshes[0].primitives[0].attributes.NORMAL !== undefined);
  assert.ok(gltf.meshes[0].primitives[0].attributes.COLOR_0 !== undefined);
});

test('site3DHTML renders on-demand button, classification badge, variant switcher, static fallback, and provenance', () => {
  const html = site3DHTML('hovenweep-castle', manifest, media);
  assert.match(html, /data-load-3d/);
  assert.match(html, /Observed survey/);
  assert.match(html, /hovenweep-square-tower-3d-preview\.jpg/);
  assert.match(html, /U\.S\. Geological Survey/);
  assert.match(html, /Hovenweep Castle/);
  assert.match(html, /data-3d-variant="hovenweep-square-tower-as-is"/);
  assert.match(html, /data-3d-variant="hovenweep-square-tower-1277ce"/);
  assert.match(html, /Reconstructed \(~1277 CE\)/);
  assert.match(html, /hovenweep-castle-photogrammetry/);
  const mv = site3DHTML('mesa-verde', manifest, media);
  assert.match(mv, /data-3d-variant="mesa-verde-chapin-canyons-as-is"/);
  assert.match(mv, /data-3d-variant="mesa-verde-chapin-canyons-1260ce"/);
  assert.match(mv, /Reconstructed \(~1260 CE\)/);
  assert.match(mv, /mesa-verde-cliff-palace-photogrammetry/);
  assert.match(mv, /mesa-verde-balcony-house-photogrammetry/);
  const tulum = site3DHTML('tulum', manifest, media);
  assert.match(tulum, /data-3d-variant="tulum-walled-precinct-as-is"/);
  assert.match(tulum, /data-3d-variant="tulum-walled-precinct-1450ce"/);
  assert.match(tulum, /Reconstructed \(~1450 CE\)/);
  assert.match(tulum, /tulum-photogrammetry/);
  assert.match(site3DHTML('maya-centers', manifest, media), /tulum-walled-precinct-as-is/);
  assert.equal(site3DHTML('chaco', manifest, media), '');
  const manifestGuideIds = new Set(manifest.models.flatMap((m) => m.guideIds));
  assert.deepEqual([...guidesWith3DModels].sort(), [...manifestGuideIds].sort(), 'Deep Dives 3D badge set matches site-3d-models.json');
});

test('validateSite3DManifest rejects tampered hash, wrong license flag, missing fallback, unsafe URL, and unknown record', async () => {
  const clone = () => structuredClone(manifest);

  const badHash = clone();
  badHash.models[0].sha256 = '0'.repeat(64);
  await assert.rejects(() => validateSite3DManifest(badHash, media, dataset.records), /SHA-256 mismatch/);

  const badLicense = clone();
  badLicense.models[0].license.projectLicenseApplies = true;
  await assert.rejects(() => validateSite3DManifest(badLicense, media, dataset.records), /Invalid 3D license/);

  const badFallback = clone();
  badFallback.models[0].fallback.mediaId = 'nonexistent-image';
  await assert.rejects(() => validateSite3DManifest(badFallback, media, dataset.records), /fallback image/);

  const badUrl = clone();
  badUrl.models[0].provenance.citations[0].url = 'http://insecure.example/test';
  await assert.rejects(() => validateSite3DManifest(badUrl, media, dataset.records), /Unsafe 3D provenance URL/);

  const badRec = clone();
  badRec.models[0].annotations[0].recordId = 'no-such-record';
  await assert.rejects(() => validateSite3DManifest(badRec, media, dataset.records), /Invalid 3D annotation/);
});

test('Hovenweep connects seven group cameras and retains the earlier canyon layers', async () => {
  const scene = manifest.models.find(m => m.id === 'hovenweep-cajon-mesa')!;
  assert.equal(scene.classification, 'interpretive-reconstruction');
  assert.deepEqual(scene.guideIds, ['hovenweep']);
  const html = site3DHTML('hovenweep',manifest,media);
  assert.ok(html.indexOf('hovenweep-cajon-mesa') < html.indexOf('hovenweep-square-tower-as-is'));
  assert.match(html, /hovenweep-little-ruin-canyon-lidar/);
  const overview = scene.annotations.filter(a => a.overviewLabel);
  assert.equal(overview.length, 7);
  for (const id of ['holly','hackberry','cajon','goodman','square','horseshoe','cutthroat']) {
    assert.ok(overview.find(a => a.id === 'mesa-' + id)?.camera, id);
  }
  assert.equal(scene.annotations.filter(a => a.detail).length,4);
  const bytes = await readFile('data/site-3d/' + scene.file);
  const gltf = JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
  const surface = gltf.accessors[gltf.meshes[0].primitives[0].attributes.POSITION];
  assert.ok(surface.max[0]-surface.min[0] > 49000);
  assert.ok(surface.max[2]-surface.min[2] > 23000);
  // The southeast corner includes Ute Peak (3,041 m). The grid samples below the summit.
  assert.ok(surface.max[1]+1600 > 3000 && surface.max[1]+1600 < 3050);
  assert.ok(surface.min[1]+1600 > 1350 && surface.min[1]+1600 < 1450);
});

test('Every detail links a registered image to its study and defers loading until opened', () => {
  const images = new Set<string>();
  for (const model of manifest.models) {
    for (const ann of model.annotations) {
      if (!ann.detail) continue;
      const photo = media.images.find(i => i.id === ann.detail!.mediaId)!;
      assert.ok(photo.creator && photo.licenseUrl && photo.sourcePage);
      assert.ok(model.provenance.citations.some(c => c.url === 'https://doi.org/' + ann.detail!.doi));
      const html = site3DHTML(model.guideIds[0],manifest,media);
      assert.ok(html.includes('data-photo="guide-media/' + photo.file + '"'));
      assert.ok(html.includes('data-photo-open="' + ann.id + '"'));
      images.add(photo.id);
    }
  }
  assert.ok(images.size >= 8);
});

test('Athens shares nine viewpoints between two periods and credits the field collection', () => {
  const guide = 'world-knossos-mycenae-athens';
  const [early, standing] = manifest.models.filter(m => m.guideIds.includes(guide));
  assert.ok(guidesWith3DModels.has(guide));
  assert.deepEqual(early.variants?.map(v => v.id), [early.id, standing.id]);
  assert.deepEqual(early.camera, standing.camera);
  assert.notEqual(early.sha256, standing.sha256);
  assert.equal(early.annotations.filter(a => a.camera).length, 9);
  assert.equal(early.annotations.filter(a => a.detail).length, 7);
  assert.equal(media.images.filter(i => i.guideIds.includes(guide) && i.license === 'Used with permission').length, 5);
  assert.equal(site3DHTML(guide, manifest, media).match(/data-site-3d="/g)?.length, 1);
});

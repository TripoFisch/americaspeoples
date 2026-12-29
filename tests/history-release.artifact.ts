import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import {unzipSync,strFromU8} from 'fflate';
import {version} from '../package.json';
import {dataset} from '../src/published-data';

test('packaged history docs describe supported date windows and the release excludes spreadsheets',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 const history=strFromU8(files['americas-peoples/web/docs/history-update.html']);
 assert.ok(files['americas-peoples/web/docs/northern-europe-next-pass.html']);
 for(const note of ['arctic-review','warfare-and-picts','cold-preserved-people'])assert.ok(files[`americas-peoples/web/docs/research/northern-europe/${note}.md`],note);
 assert.match(history,/Dated finds.*attestation/);
 assert.ok(!Object.keys(files).some(name => /\.xlsx$/i.test(name)));
 const artifacts=JSON.parse(await readFile('release/artifacts.json','utf8'));
 assert.ok(!artifacts.artifacts.some((artifact:{filename:string}) => /\.xlsx$/i.test(artifact.filename)));
});

test('the packaged evidence appendix contains every canonical published record exactly once',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 const appendix=JSON.parse(strFromU8(files['americas-peoples/web/evidence-appendix.json']));
 const ids=appendix.records.map((entry:any)=>entry.record.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(ids.sort(),dataset.records.map(record=>record.id).sort());
});

test('the complete topic release includes the new guides and current coverage',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 for(const name of ['multi-atlas-plan','maritime-trade-expansion','coverage-15-review','voyage-coverage-review','remaining-topic-dives','world-coverage-audit','australasia-archaeology','interior-frontiers','shield-aleutian-local-histories','three-regional-gaps','trade-coverage-audit','eastern-brazil']){
  assert.ok(files[`americas-peoples/web/docs/${name}.md`],name);
  assert.ok(files[`americas-peoples/web/docs/${name}.html`],name);
 }
 assert.match(strFromU8(files['americas-peoples/web/docs/world-coverage-audit.html']),/not.*empty of people/);
});
test('the land and sovereignty guide ships with explicit timeline limits',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 assert.ok(files['americas-peoples/web/docs/land-sovereignty-dives.md']);
 const guide=files['americas-peoples/web/docs/land-sovereignty-dives.html'];assert.ok(guide);
 for(const term of ['1934','1959','Kinchela','Parihaka','Sakakal'])assert.ok(strFromU8(guide).includes(term),term);
});
test('the community topic coverage link opens a packaged source guide',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 const guide=files['americas-peoples/web/docs/community-topic-dives.html'];
 assert.ok(guide,'community-topic-dives.html must ship with the topic index link');
 assert.ok(files['americas-peoples/web/docs/community-topic-dives.md']);
 for(const name of ['Haudenosaunee','Amazonian','Caribbean','1,860','31'])assert.ok(strFromU8(guide).includes(name),name);
});
test('the self-host release contains the linked history explanation as readable HTML',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 assert.ok(files['americas-peoples/server/release_retention.py'],'safe rolling retention must ship with the server');
 const guide=files['americas-peoples/web/docs/history-update.html'];
 assert.ok(guide,'history-update.html must ship with the link in the app');
 assert.match(strFromU8(guide),/History atlas/);
 assert.match(strFromU8(guide),/territorial boundaries/);
});
test('the interface guide ships with its public About link',async()=>{
 const files=unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
 const guide=files['americas-peoples/web/docs/ui-redesign.html'];
 assert.ok(guide,'ui-redesign.html must ship with the app');
 assert.ok(files['americas-peoples/web/docs/ui-redesign.md']);
 assert.match(strFromU8(guide),/Watch and Explore/);
 assert.match(strFromU8(guide),/Conflict coverage is incomplete/);
});

test('SEO crawl files, sitemaps, llms.txt, canonical tags, and JSON-LD ship in dist and self-host zip', async () => {
  const files = unzipSync(await readFile(`release/americas-peoples-v${version}-selfhost.zip`));
  for (const rel of [
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'tripofisch-site/spread-of-peoples/sitemap.xml',
    'tripofisch-site/spread-of-peoples/llms.txt',
  ]) {
    await access(`dist/${rel}`);
    assert.ok(files[`americas-peoples/web/${rel}`], `selfhost zip missing ${rel}`);
  }

  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.match(robots, /Content-Signal:\s*search=yes,\s*ai-input=yes,\s*ai-train=yes/);
  assert.match(robots, /Allow:\s*\//);
  assert.match(robots, /Disallow:\s*\/api\//);
  assert.match(robots, /Sitemap:\s*https:\/\/americaspeoples\.11mosswood\.us\/sitemap\.xml/);

  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 320, `expected >= 320 sitemap URLs, got ${locs.length}`);
  for (const loc of locs) {
    assert.ok(!loc.includes('evidence-appendix.html'), `excluded dump in sitemap: ${loc}`);
    assert.ok(!loc.includes('/sites/reports/'), `noindex report in sitemap: ${loc}`);
    assert.ok(!loc.includes('/docs/intake/'), `intake notice in sitemap: ${loc}`);
    const pathname = new URL(loc).pathname;
    const localPath = pathname === '/' ? 'dist/index.html' : `dist${pathname}`;
    await access(localPath);
  }

  const summary = JSON.parse(await readFile('dist/world-summary.json', 'utf8'));
  const llms = await readFile('dist/llms.txt', 'utf8');
  assert.ok(llms.includes(summary.records.toLocaleString('en-US')), 'llms.txt includes live record count');
  assert.ok(llms.includes(summary.references.toLocaleString('en-US')), 'llms.txt includes live reference count');
  assert.ok(llms.includes(summary.guides.toLocaleString('en-US')), 'llms.txt includes live guide count');

  for (const rel of [
    'index.html',
    'sites/chaco-culture.html',
    'sites/world-human-family.html',
    'sites/species/homo-neanderthalensis.html',
    'sites/sources-attributions.html',
    'docs/history-update.html',
    'docs/coverage-audit.html',
  ]) {
    const html = await readFile(`dist/${rel}`, 'utf8');
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/americaspeoples\.11mosswood\.us\//, `${rel} canonical`);
    assert.match(html, /<meta\s+name="description"\s+content="/, `${rel} description`);
    assert.match(html, /<meta\s+name="robots"\s+content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"/, `${rel} robots`);
    assert.match(html, /<link\s+rel="alternate"\s+type="text\/markdown"\s+href="https:\/\/americaspeoples\.11mosswood\.us\/llms\.txt"/, `${rel} llms.txt link`);
    assert.match(html, /property="og:title"/, `${rel} og:title`);
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    assert.ok(ld, `${rel} JSON-LD`);
    assert.equal(JSON.parse(ld[1])['@context'], 'https://schema.org', `${rel} valid JSON-LD`);
  }

  const report = await readFile('dist/sites/reports/cahokia.html', 'utf8');
  assert.match(report, /<meta name="robots" content="noindex,follow">/);
  assert.match(report, /<link rel="canonical" href="https:\/\/americaspeoples\.11mosswood\.us\/sites\/reports\/cahokia\.html">/);
  assert.ok(!report.includes('data-website-id='), 'noindex report stub stays free of analytics bloat');
});

test('Umami SPA and engaged-time analytics tags ship cleanly across app, guides, docs, and hub', async () => {
  await access('dist/sites/guide-analytics.js');
  const indexHtml = await readFile('dist/index.html', 'utf8');
  assert.match(indexHtml, /data-website-id="1d33ce1e-1cb0-4299-8b30-9bbe3fc50a47"/);
  assert.match(indexHtml, /data-auto-track="false"/);
  assert.match(indexHtml, /data-domains="americaspeoples\.11mosswood\.us"/);
  assert.match(indexHtml, /data-performance="true"/);

  for (const rel of ['dist/sites/chaco-culture.html', 'dist/docs/history-update.html']) {
    const html = await readFile(rel, 'utf8');
    assert.match(html, /data-website-id="1d33ce1e-1cb0-4299-8b30-9bbe3fc50a47"/, rel);
    assert.match(html, /data-performance="true"/, rel);
    assert.match(html, /sites\/guide-analytics\.js/, rel);
  }

  const hubHtml = await readFile('dist/tripofisch-site/spread-of-peoples/index.html', 'utf8');
  assert.match(hubHtml, /data-website-id="e683271e-79c6-4a90-a35f-d687b6d03cec"/);
  assert.match(hubHtml, /data-performance="true"/);
  assert.match(hubHtml, /\/assets\/engaged-time\.js/);
});

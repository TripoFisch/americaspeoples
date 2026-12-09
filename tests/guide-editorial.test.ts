import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

interface Guide {
 id: string;
 title: string;
 intro: string;
 description: string;
 scope: string;
 map: {points: {id: string; description: string}[]};
 sections: {
  heading: string;
  paragraphs: {text: string}[];
  rows?: {cells: string[]; sources: string[]}[];
 }[];
 sectionAliases?: Record<string, string>;
}

function guides(file: string): Guide[] {
 const json = new URL('../data/atlases/' + file + '.json', import.meta.url);
 return JSON.parse(readFileSync(json, 'utf8')).guides;
}

test('Everyday Writing explains the written record without claiming voyage routes', () => {
 const writing = guides('africa/writing-deep-dives').find(guide => guide.id === 'world-everyday-writing')!;
 assert.equal(writing.sections.length, 2);
 assert.doesNotMatch(JSON.stringify(writing.sections), /monsoon|sailing tracks/i);
 assert.equal(writing.sectionAliases?.['reading-2'], 'reading-1');
});

test('Roman guides contain one copy of each reading and preserve the old links', () => {
 const romanGuides = guides('europe/deep-dives');
 for (const id of ['world-roman-cities', 'world-roman-transformations']) {
  const guide = romanGuides.find(item => item.id === id)!;
  assert.equal(guide.sections.length, 5, id);
  assert.equal(new Set(guide.sections.map(section => section.heading)).size, 5, id);
  assert.equal(guide.sectionAliases?.['reading-5'], 'reading-4');
  assert.equal(guide.sectionAliases?.['reading-6'], 'reading-4');
 }
});

test('fossil catalogue introductions distinguish map markers from catalogue entries', () => {
 const guidesToCheck = [
  ...guides('africa/hominin-fossils-deep-dives'),
  ...guides('europe/neanderthal-fossils-deep-dives'),
 ];
 for (const guide of guidesToCheck) {
  const catalogue = guide.sections.at(-1)!.rows!;
  assert.doesNotMatch(guide.title, /\bevery\b/i);
  assert.match(guide.scope, /\b(?:map|mapped)\b/i);
  assert.match(guide.scope, /\bcatalogue\b/i);
  assert.ok(guide.map.points.length > 0 && catalogue.length > guide.map.points.length, guide.id);
 }
});

test('fossil catalogue entries carry complete summaries and keep key dating disputes visible', () => {
 const fossilGuides = [...guides('africa/hominin-fossils-deep-dives'), ...guides('europe/neanderthal-fossils-deep-dives')];
 for (const guide of fossilGuides) {
  for (const {cells, sources} of guide.sections.at(-1)!.rows!) {
   assert.ok(cells.every(cell => !/…|\.{3}/.test(cell)), `${guide.id}: ${cells[0]}`);
   assert.ok(sources.length > 0, `${guide.id}: ${cells[0]} needs a citation`);
  }
 }
 const australopiths = fossilGuides.find(guide => guide.id === 'world-australopithecus-fossils')!;
 const rows = australopiths.sections.at(-1)!.rows!;
 const member4 = rows.find(row => row.cells[0].startsWith('Sterkfontein Member 4'))!;
 assert.match(member4.cells.join(' '), /cosmogenic/i);
 assert.match(member4.cells.join(' '), /fossil-animal|faun|biochron/i);
 assert.equal(member4.sources.some(url => url.includes('2123516119')), true);
 assert.equal(member4.sources.some(url => url.includes('2210627119')), true);
 const early = fossilGuides.find(guide => guide.id === 'world-pre-1ma-world')!;
 const kozarnika = early.sections.at(-1)!.rows!.find(row => row.cells[0].startsWith('Kozarnika Cave'))!;
 assert.match(kozarnika.cells.join(' '), /0\.75.*1\.6|1\.6.*0\.75/);
 assert.match(kozarnika.cells.join(' '), /magnetostratigraphy/i);
 const neanderthals = fossilGuides.find(guide => guide.id === 'world-neanderthal-fossils')!;
 const qaleh = neanderthals.sections.at(-1)!.rows!.find(row => row.cells[0].startsWith('Qaleh Kurd'))!;
 assert.match(qaleh.cells.join(' '), /molar/i);
 assert.doesNotMatch(qaleh.cells.join(' '), /canine/i);
});

test('Grăunceanu describes the evidence and cites the published disagreement', () => {
 const guide = guides('africa/hominin-fossils-deep-dives').find(item => item.id === 'world-pre-1ma-world')!;
 const row = guide.sections.at(-1)!.rows!.find(item => item.cells[0].startsWith('Grăunceanu'))!;
 assert.match(row.cells.join(' '), /challenged/);
 assert.match(row.cells.join(' '), /unidentified/i);
 assert.doesNotMatch(row.cells.join(' '), /Early Homo|…/);
 assert.ok(row.sources.some(source => source.includes('S0047248425001393')));
});

test('repeated generic archaeology and early-site prose is gone and evidence tables remain', () => {
 const archaeology = guides('africa/archaeology-sites-deep-dives');
 const genericSection = /Stratigraphy, Chronological Controls|Conservation Context, Public Heritage/;
 assert.ok(archaeology.every(guide => guide.sections.every(section => !genericSection.test(section.heading))));

 const earlyGuides = guides('africa/origins-deep-dives');
 const laetoli = earlyGuides.find(guide => guide.id === 'world-laetoli')!;
 assert.deepEqual(laetoli.sections.slice(0, 3).map(section => section.heading.match(/^Site [GSA]/)?.[0]), [
  'Site G', 'Site S', 'Site A',
 ]);
 assert.match(laetoli.sections.at(-1)!.heading, /ash is dated/);
 assert.ok(laetoli.sections.every(section => section.paragraphs.length > 0));
});

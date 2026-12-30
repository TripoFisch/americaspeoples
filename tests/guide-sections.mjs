import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const {pages} = JSON.parse(await readFile('data/site-guide-content.json', 'utf8'));

// Check every authored section and paragraph even when an editor shortens the guide.
export async function checkGuideSections(page, id) {
  const guide = pages.find(g => g.id === id);
  assert.ok(guide?.sections.length, id);
  assert.deepEqual(await page.locator('#architecture section h2').allTextContents(), guide.sections.map(s => s.heading));
  for (const [i, section] of guide.sections.entries()) {
    const body = await page.locator('#section-' + i).textContent();
    for (const p of section.paragraphs) assert.ok(body.includes(p.text), id + ' / ' + section.heading);
  }
}

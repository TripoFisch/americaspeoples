import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('guide verification widens for evidence, untracked code, dependencies and invalid receipts', () => {
  const cwd = mkdtempSync(join(tmpdir(),'atlas-scope-'));
  const git = (...args:string[]) => execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
  const file = (name:string, text:string) => writeFileSync(join(cwd,name),text);
  const module = pathToFileURL(resolve('scripts/guide-release.mjs')).href;
  const profile = (sha:string) => execFileSync(process.execPath,['--input-type=module','-e',
    'import {planFor} from '+JSON.stringify(module)+';console.log(planFor(process.argv[1]).guides)',sha],
    {cwd,encoding:'utf8'}).trim();
  try {
    git('init','--quiet');
    mkdirSync(join(cwd,'data'));
    file('package.json','{"version":"0.48.0"}');
    file('data/site-3d-models.json','{}');
    file('data/claims.json','[]');
    git('add','.');
    git('-c','user.name=Release check','-c','user.email=check@example.invalid','commit','-qm','baseline');
    const base=git('rev-parse','HEAD');
    assert.equal(profile(base),'false');
    file('data/site-3d-models.json','{"models":[]}');
    file('package.json','{"version":"0.49.0"}');
    assert.equal(profile(base),'true');
    assert.equal(profile('main'),'false');
    file('package.json','{"version":"0.49.0","dependencies":{"lib":"2"}}');
    assert.equal(profile(base),'false');
    file('package.json','{"version":"0.49.0"}');
    file('data/claims.json','[1]');
    git('add','data/claims.json');
    assert.equal(profile(base),'false');
    file('data/claims.json','[]');
    git('add','data/claims.json');
    file('new-runtime.js','console.log(1)');
    assert.equal(profile(base),'false');
  } finally {
    rmSync(cwd,{recursive:true,force:true,maxRetries:3});
  }
});

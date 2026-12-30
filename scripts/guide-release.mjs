// Conservative scope check for the atlas's static archaeological guides.
// The caller supplies the source SHA from the active deployment receipt.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';

const git = (...args) => execFileSync('git', ['-c','core.safecrlf=false',...args],
  {encoding:'utf8',maxBuffer:64*1024*1024,windowsHide:true});
const versionFiles = new Set(['package.json','package-lock.json', ...[
  'coverage-audit','eastern-brazil-coverage','sparse-ten-coverage','trade-coverage-audit',
  'trade-pre1200-audit','world-coverage-audit'
].map(name=>'data/'+name+'.json')]);

export function onlyVersionChanged(file, before, after, from, to) {
  if (!versionFiles.has(file) || !/^\d+\.\d+\.\d+$/.test(to)) return false;
  const old = JSON.parse(before);
  if (old.version !== from) return false;
  old.version = to;
  if (file === 'package-lock.json') {
    if (old.packages[''].version !== from) return false;
    old.packages[''].version = to;
  }
  return isDeepStrictEqual(old, JSON.parse(after));
}

export function guidePath(file) {
  return /^(?:data\/site-3d-models\.json|data\/site-3d\/[\w-]+\.glb|data\/guide-media\/(?:manifest\.json|[\w-]+\.(?:jpg|webp|png))|scripts\/(?:site-3d-build|site-map-opening)\.ts|src\/site-3d-viewer\.ts)$/.test(file);
}

export function planFor(base) {
  const full = reason => ({guides:false,reason});
  if (!base) return full('Full release requested');
  if (!/^[a-f0-9]{40}$/.test(base)) return full('Expected a complete receipt commit');
  try {
    git('merge-base','--is-ancestor',base,'HEAD');
    const lines = s=>s.split('\0').filter(Boolean);
    const tracked = lines(git('diff','--name-only','--no-renames','-z',base,'--'));
    const untracked = lines(git('ls-files','--others','--exclude-standard','-z'));
    const old = file => git('show',base+':'+file);
    const current = file => readFileSync(file,'utf8');
    const from = JSON.parse(old('package.json')).version;
    const to = JSON.parse(current('package.json')).version;
    let relevant = false;
    for (const file of [...tracked,...untracked]) {
      if (guidePath(file)) { relevant = true; continue; }
      // Existing build outputs are regenerated. Do not ignore shared scripts or styles.
      if (/^sites\/(?:(?:(?:reports|species)\/)?[\w-]+\.html|sources-attributions\.json|site-3d-viewer\.js|models\/[\w-]+\.glb|guide-media\/[\w.-]+)$/.test(file)) continue;
      if (/^(?:scripts\/(?:verify-release|guide-release)\.mjs|docs\/[^/]+\.md|CHANGELOG\.md|DEPLOYMENT\.md|tests\/(?:guide-enrichment|site-3d-models|guide-release)\.test\.ts|tests\/site-3d-viewer\.browser\.mjs)$/.test(file)) continue;
      if (/^scripts\/(?:hovenweep-mesa|hovenweep-sources|machu-picchu-model)\.py$/.test(file)) continue;
      if (versionFiles.has(file) && onlyVersionChanged(file,old(file),current(file),from,to)) continue;
      if (file === 'src/deep-dives.ts') {
        const strip = s=>s.replace(/\r\n/g,'\n').replace(/^export const guidesWith3DModels = new Set\(\[(?:'[a-z0-9-]+',?)+\]\);$/m,'');
        if (strip(old(file))===strip(current(file))) continue;
      }
      return full('Outside guide scope: '+file);
    }
    return relevant ? {guides:true,reason:'Only guide models, media, presentation and release metadata changed'} :
      full('No supported guide source changes found');
  } catch (error) {
    return full('Could not confirm the release scope: '+error.message.split('\n')[0]);
  }
}

export function guideChecks(phases) {
  // Reuse the normal commands. Missing checks must never silently drop out.
  const checks = [
    'typescript/bin/tsc','scripts/validate.ts','scripts/build.ts',
    'tests/guide-layout.browser.mjs','test_*.py','tests/site-guides.browser.mjs',
    'tests/site-3d-viewer.browser.mjs','tests/deep-dives.browser.mjs',
    'tests/guide-enrichment.browser.mjs'
  ];
  const units = phases.find(([name])=>name==='Unit tests');
  const args = units[2].filter(arg=>!arg.endsWith('.test.ts') || /guide|site-|deep-dives|terrain|source-attribution/.test(arg));
  if (!args.includes('tests/site-3d-models.test.ts')) throw new Error('Missing guide contract tests');
  return [['Guide and attribution tests',units[1],args], ...checks.map(key=>{
    const phase = phases.find(([, , args])=>args.some(arg=>arg.replaceAll('\\','/').endsWith(key)));
    if (!phase) throw new Error('Missing required guide check: '+key);
    return phase;
  })];
}

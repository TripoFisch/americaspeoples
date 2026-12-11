import {performance} from 'node:perf_hooks';
import {writeFile,mkdir} from 'node:fs/promises';
import {dataset} from '../src/published-data';
import {newProposal} from '../src/editor';
import {inspectImport} from '../src/proposals';
import {setPhysicalData,hazardTimes} from '../src/physical';
import hazards from '../data/hazard-events.json';
import ice from '../data/ice-snapshots.json';
import {smartYearsPerSecond} from '../src/timeline';
import {advancePlayback} from '../src/time';
import {PlaybackIndex} from '../src/playback-index';
import {recordsForView,retainCurrentSelection} from '../src/atlas-view';
import {storySceneDate} from '../src/shared-movie';
import {stories} from '../src/stories';

const proposals=dataset.records.map(record=>newProposal(record));
const timings:Record<string,number>={};
function measure(name:string,fn:()=>unknown){const start=performance.now();fn();timings[name]=performance.now()-start;}
measure('importNewSnapshotMs',()=>inspectImport(proposals,[],dataset.records));
measure('importDuplicateSnapshotMs',()=>inspectImport(proposals,proposals,dataset.records));
setPhysicalData(hazards,ice);
measure('playback100TicksMs',()=>{for(let i=0;i<100;i++){
 const records=[...dataset.records,...hazardTimes(new Set(),false)];
 const year=1000+i*7;smartYearsPerSecond(records,year);advancePlayback(records,year,100);
}});
const enabled=[...dataset.records,...hazardTimes(new Set(),false)];
let index:PlaybackIndex;
measure('playbackIndexBuildMs',()=>{index=new PlaybackIndex(enabled);});
measure('indexedPlayback100TicksMs',()=>{for(let i=0;i<100;i++){
 const year=1000+i*7;index.yearsPerSecond(year);index.advance(year,100);
}});
// Measure render preparation separately from the playback clock above. Warm
// the scene index first so the lookup measurement represents normal playback.
const records = dataset.records;
const chapter = stories[0].scenes[0];
const noVoyages = [] as const;
storySceneDate(chapter, records, noVoyages);
measure('movieView100FramesMs', () => {
 for (let i = 0; i < 100; i++) recordsForView(records, 'movie', 1200 + i * 7);
});
measure('emptySelection100FramesMs', () => {
 for (let i = 0; i < 100; i++) retainCurrentSelection([], records, 'movie');
});
measure('sceneDate1000LookupsMs', () => {
 for (let i = 0; i < 1000; i++) storySceneDate(chapter, records, noVoyages);
});
const report={records:dataset.records.length,hazards:hazards.events.length,measuredAt:new Date().toISOString(),timings};
await mkdir('test-results',{recursive:true});
await writeFile(process.env.BENCHMARK_OUT||'test-results/scalability-benchmark.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));

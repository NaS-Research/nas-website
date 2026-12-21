import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyWork} from '../../src/lib/admin/daily-work.mjs';
import {libraryWork,modelWork} from '../../src/lib/admin/library-work.mjs';
import {libraryRelations} from '../../src/lib/clinical-relations/library.mjs';

const now=Date.parse('2026-12-21T17:30:00Z');
const at=value=>new Date(value).toISOString();
function snapshot(jobs,stamp=now){
  return {sources:[{source:'video',device:'studio',received_at:at(stamp),
    payload:{jobs:jobs.map(job=>({sourceRuntime:'nas-core',observedAt:at(now),heartbeatAt:at(now),...job}))}}]};
}
test('Chicago activity window uses source changes and separates releases from completed work',()=>{
  const today=at(now-3600000);
  const {groups:g}=dailyWork(snapshot([
    {id:1,status:'blocked',stateChangedAt:'2026-12-20T05:59:59Z'},
    {id:2,status:'blocked',stateChangedAt:'2026-12-20T06:00:00Z',blocker:{taskId:'stable-2',provenance:'Task record',nextAction:'Review sources',taskUrl:'https://nasresearch.bio/account/admin',taskUrlProvenance:'Registry'}},
    {id:3,status:'done',stateChangedAt:today,releaseStatus:'scheduled',releaseAt:at(now+86400000)},
    {id:4,status:'running',stateChangedAt:today},
    {id:5,status:'waiting'},
    {id:6,status:'cancelled',stateChangedAt:today},
    {id:7,status:'waiting',stateChangedAt:today},
  ]),now);
  assert.deepEqual(g.active.map(r=>r.job.id),['studio:4']);
  assert.deepEqual(g.planned.map(r=>r.job.id),['studio:7']);
  assert.deepEqual(g.attention.map(r=>r.record.id),['stable-2']);
  assert.equal(g.attention[0].record.nextAction,'Review sources');
  assert.equal(g.attention[0].record.taskUrl,'https://nasresearch.bio/account/admin');
  assert.equal(g.completed.length,1);
  assert.equal(g.releases.length,1);assert(g.releases[0].scheduled);
  assert.equal(g.reports.length,3);
});
test('a stale task cannot count as active or complete, incomplete library entries do not age out',()=>{
  const {groups:g}=dailyWork(snapshot([{id:1,status:'running',stateChangedAt:at(now-60000)}],now-120000),now);
  assert.equal(g.unconfirmed.length,1);assert.equal(g.active.length+g.completed.length,0);
  const old=libraryRelations(null,[{name:'Asthma',id:'asthma',kind:'condition',status:'draft',updatedAt:'2001-01-01'}]);
  assert.equal(old.queue().filter(row=>row.key==='condition:asthma').length,1);
});
test('library checks keep private dictionary content, internal receipts and blank links out of the projection',async()=>{
  const {updates,drugAudit}=await libraryWork([{id:'qa',term:'QA',spoken:false,definition:'hidden-value'}]);
  assert(drugAudit);assert(!JSON.stringify(updates).includes('hidden-value'));assert(!JSON.stringify(updates).includes('/Volumes/'));
  assert(updates.find(item=>item.key==='dictionary:qa').detail.includes('audio'));
  assert.equal(new Set(updates.map(r=>r.key)).size,updates.length);
  assert(updates.every(r=>r.href.startsWith('/')&&!r.href.startsWith('//')));
  assert(modelWork([{id:'qa-model',label:'Test'}],()=>[])[0].detail.includes('model notes'));
});

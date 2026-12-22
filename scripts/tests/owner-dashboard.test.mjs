import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyWork} from '../../src/lib/admin/daily-work.mjs';
import {libraryWork,modelWork,terminologyWork,drugWork} from '../../src/lib/admin/library-work.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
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
  assert(updates.some(item=>item.key==='drug:ciprofloxacin'));
  assert(!updates.some(item=>item.key==='drug:acetaminophen'));
  assert(drugAudit);assert(!JSON.stringify(updates).includes('hidden-value'));assert(!JSON.stringify(updates).includes('/Volumes/'));
  assert(updates.find(item=>item.key==='dictionary:qa').detail.includes('audio'));
  assert.equal(new Set(updates.map(r=>r.key)).size,updates.length);
  assert(updates.every(r=>r.href.startsWith('/')&&!r.href.startsWith('//')));
  assert(modelWork([{id:'qa-model',label:'Test'}])[0].detail.includes('model notes'));
});

test('approved stand-alone subjects clear without a usage link, real missing fields and holds remain',()=>{
  const complete=PUBLIC_STUDIO_MODELS.filter(m=>['active-comet','human-serum-albumin-1ao6'].includes(m.id));
  assert.equal(complete.length,2);
  assert.deepEqual(modelWork(complete),[]);
  const gap={id:'qa-asset',label:'Incomplete'};
  const pending={...complete[0],publicationApproved:false};
  const before=modelWork([pending,gap]);
  assert.equal(before.length,2);
  assert.equal(before[0].status,'Approval needed');
  assert.match(before[1].detail,/model notes, sources, thumbnail/);
  assert.deepEqual(modelWork([...complete,gap]),[before[1]]);
});
test('record completion removes only its own task, including private terms and resolved flags',()=>{
  const term={id:'term-a',term:'A',private:true,source:'Source',definition:'Meaning',pronunciation:'Guide',spoken:true};
  const missing={...term,id:'term-b',term:'B',definition:'  '};
  const before=terminologyWork([{...term,spoken:false},missing]);
  assert.equal(before.length,2);
  assert.equal(before[0].detail,'Add audio.');
  assert.deepEqual(terminologyWork([term,missing]),[before[1]]);
  assert.deepEqual(terminologyWork([term]),[]);
  const ledger={fullInventoryClosure:{remainingReviewFlags:[]},drugs:[{slug:'acetaminophen',status:'requires_review'}]};
  assert.equal(drugWork(ledger).length,1);
  ledger.drugs[0].status='complete';
  assert.deepEqual(drugWork(ledger),[]);
});
test('a referenced unpublished comparison stays on hold until approval and release',()=>{
  const draft={id:'asthma',name:'Asthma',kind:'condition',status:'draft',visualApproval:'pending'};
  const dependency=record=>libraryRelations([], [record]).queue().find(r=>r.key==='condition:asthma');
  const hold=dependency(draft);
  assert.equal(hold.status,'Visual review');
  assert.equal(hold.uses.length,2);
  assert.equal(dependency({...draft,visualApproval:'approved'}).status,'Draft');
  const after=libraryRelations([], [{...draft,id:'heart-failure',name:'Heart failure'}]);
  assert(!after.queue().some(r=>r.key==='condition:heart-failure'));
});

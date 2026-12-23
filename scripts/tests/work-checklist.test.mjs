import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {checklistForDay,chicagoDay,validDay,videoWork} from '../../src/lib/admin/work-checklist.mjs';

const day='2026-12-22', next='2026-12-23', at='2026-12-22T21:20:00Z', now=Date.parse(at);
const record=(fields={})=>({day,id:'pgx-main-english',group:'video',title:'Main · English',
  status:'done',at,evidence:'Verified export',source:'Media receipt',...fields});
const snapshot=(records,received_at=at)=>({received_at,payload:{dailyChecklist:{version:1,records}}});
const build=(records,live=[],date=day,current=day,clock=now)=>checklistForDay(date,current,live,records,clock,[]);
test('Chicago day boundary and 16 stable language and format targets',()=>{
  assert.equal(chicagoDay(Date.parse('2026-12-23T05:59:59Z')),day);
  assert.equal(chicagoDay(Date.parse('2026-12-23T06:00:00Z')),next);
  assert.equal(validDay('2026-02-30'),false);
  const targets=videoWork('pgx','Pharmacogenomics');
  assert.equal(new Set(targets.map(r=>r.id)).size,16);
  assert.equal(targets.filter(r=>r.id.startsWith('pgx-main-')).length,8);
});
test('counts distinct finished exports, excluding earlier builds and schedule-only records',()=>{
  const view=build([record({release:'scheduled',builtDay:day}),
    record({id:'anti-main-english',release:'scheduled',builtDay:'2026-12-21'}),
    record({id:'community',group:'community',release:'scheduled',builtDay:day}),
    record({id:'pgx-short-english',status:'blocked',builtDay:day}),
    record({id:'proof',status:'working'}),record({id:'unknown',status:'unknown'})]);
  assert.equal(view.total,6);
  assert.equal(view.builds,1);
  assert.equal(view.done,3);
  assert.equal(view.blocked,1);
  assert.equal(view.working,1);
  assert.equal(view.unknown,1);
  assert.equal(view.remaining,3);
});
test('ignores generic jobs and future records, coalesces by stable dated ID',()=>{
  const old=record({status:'working',at:'2026-12-22T20:59:00Z'});
  const newer=record({builtDay:day,href:'https://nasresearch.bio/?token=private'});
  const future=record({id:'future',at:'2026-12-22T22:00:00Z'});
  const view=build([old],[snapshot([newer,future]),{payload:{jobs:[{id:'done',status:'done'}]}}]);
  assert.equal(view.total,1);
  assert.equal(view.builds,1);
  assert.equal(view.groups[0].items[0].href,null);
  assert.equal(view.groups[0].items[0].status,'done');
});
test('fresh day resets targets and dated records remain visible in history',()=>{
  const old=record({builtDay:day});
  const time=Date.parse('2026-12-23T10:00:00Z');
  const today=checklistForDay(next,next,[],[old],time);
  assert.equal(today.done,0);
  assert.equal(today.builds,0);
  assert.equal(today.groups.find(g=>g.id==='video').items.length,16);
  assert.ok(today.dates.includes(day));
  const history=build([old],[],day,next,time);
  assert.equal(history.done,1);
  assert.equal(history.builds,1);
});
test('private dashboard and storage endpoint use the existing owner and admin checks',()=>{
  const load=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
  const page=load('src/app/account/admin/page.jsx');
  assert.match(page,/if\(!session\.user\)redirect\('\/login'\)/);
  assert.match(page,/if\(!session\.isAdmin\|\|!isTerminologyOwner\(session\.user\)\)notFound\(\);\s*return <ActivityConsole/);
  const api=load('src/app/api/admin/work-checklist/route.js');
  assert.match(api,/private, no-store/);
  const authorization=api.indexOf('!session.isAdmin || !isTerminologyOwner(session.user)');
  assert.match(api,/if \(!session\.user\).*401/);
  assert.ok(authorization>=0 && authorization<api.indexOf("from('nas_owner_work_items')"));
  const consolePage=load('src/components/admin/ActivityConsole.jsx');
  const checklist=consolePage.indexOf('<WorkChecklist ');
  assert.ok(checklist>=0 && checklist<consolePage.indexOf('<LibraryWork '));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {releases, validReleaseList, assignmentKey, reconcileReleases} from '../../src/lib/admin/release-completions.mjs';

const now = Date.parse('2026-12-24T04:30:00Z');
const row = {id:'cover-a', day:'2026-12-23', title:'Cover A', priority:7, status:'planned', completed_at:null};
const sha = data => createHash('sha256').update(data).digest('hex');
const receipt = {assignment:assignmentKey(row),path:'/learn/a.png',sha256:sha('file')};
const sibling = {...row,id:'cover-b',title:'Cover B'};
const fail = () => assert.fail('unexpected access');

test('versioned receipts are unique and pinned to exact public bytes', () => {
  assert.ok(validReleaseList(releases));
  for (const r of releases) {
    const asset = readFileSync(new URL('../../public' + r.path, import.meta.url));
    assert.ok(asset.length && asset.length <= 8*1024*1024);
    assert.equal(sha(asset), r.sha256);
  }
  assert.equal(validReleaseList([receipt,receipt]), false);
  for (const path of ['//other/example.png','/../a.png','/api/a?x.png','/learn/%2f.png']) {
    assert.equal(validReleaseList([{...receipt,path}]),false);
  }
});

test('only exact owner assignment changes after public readback, history and siblings survive replay',async()=>{
  const rows = [{...sibling},{...row}];
  let writes=0;
  const client={from(table){
    assert.equal(table,'nas_owner_work_items');
    const filters={};
    return {
      update(change){ assert.deepEqual(change,{completed_at:new Date(now).toISOString()});return this; },
      eq(key,value){filters[key]=value;return this;},
      is(key,value){assert.equal(key,'completed_at');assert.equal(value,null);return this;},
      select(){return this;},
      maybeSingle(){
        assert.deepEqual(filters,{owner_id:'owner',id:row.id,day:row.day,title:row.title,priority:7,status:'planned'});
        writes++;
        rows[1].completed_at = new Date(now).toISOString();
        return {data:rows[1]};
      }
    };
  }};
  await reconcileReleases(client,'owner',rows,[receipt],(url,options)=>{
    assert.equal(url,'https://nasresearch.bio/learn/a.png');
    assert.equal(options.credentials,'omit');
    assert.equal(options.redirect,'error');
    return new Response('file');
  },now);
  await reconcileReleases(client,'owner',rows,[receipt],fail,now+60000);
  assert.equal(writes,1);
  assert.deepEqual(rows[0],sibling);
  assert.equal(rows[1].completed_at,new Date(now).toISOString());
});

test('future Chicago days, blocked, unrelated, completed or mismatched daily work never qualifies',async()=>{
  for(const change of [{id:'other'}, {title:'renamed'}, {day:'2026-12-22'}, {priority:8},
    {completed_at:'saved'}, {status:'blocked'}, {day:'2026-12-24'}, {priority:5}, {priority:2}, {id:'quota:2026-12-23:7'}]){
    const item={...row,...change};
    const exact = item.status==='blocked' || item.completed_at || item.day>'2026-12-23' ||
      [2,5].includes(item.priority) || item.id.startsWith('quota:');
    await reconcileReleases({from:fail},'owner',[item],exact?[{...receipt,assignment:assignmentKey(item)}]:[receipt],fail,now);
  }
});

test('missing, changed or unavailable production evidence leaves the work open',async()=>{
  for(const get of [()=>new Response('file',{status:404}),()=>new Response('other'),()=>{throw Error('offline')}]) {
    let accessed=false;
    await assert.rejects(reconcileReleases({from(){accessed=true;}},'owner',[row],[receipt],get,now));
    assert.equal(accessed,false);
  }
});

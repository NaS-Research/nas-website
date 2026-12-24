import assert from 'node:assert/strict';
import test from 'node:test';
import {HOME_MODEL_ROSTER as home, dailyStudioModels} from '../../src/lib/anatomy-studio/home-model-roster.mjs';
import {INSTITUTE_MODEL_ROSTER as institute} from '../../src/lib/anatomy-studio/institute-model-roster.mjs';
import {getModelOfTheDay, getNextChicagoMidnight, dailySelection} from '../../src/lib/anatomy-studio/model-of-the-day.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';

const date = i => new Date(Date.UTC(2026,11,12+i,12));
const ids = models => models.map(m=>m.id);

test('both daily rotations exactly cover the published Studio library and preserve asset identity',()=>{
  const links = publicStudioSearchRecords.map(r=>r.href).sort();
  for (const models of [home,institute]) {
    assert.deepEqual(models.map(m=>m.href).sort(),links);
    for (const m of models) {
      const source = PUBLIC_STUDIO_MODELS.find(x=>x.id===m.id);
      assert.equal(m.href,'/institute/3d-studio?model='+m.id);
      assert.equal(m.asset.deliveryURL, source.deliveryURL);
      assert.equal(m.asset.sourceSHA256, source.sourceSHA256);
      assert.equal(m.asset.structures, source.structures);
      assert.ok(m.image && m.alt && m.category && m.description && m.title);
      assert.ok(m.asset.rights.publicWebsiteUseAuthorized && m.asset.publicationApproved);
      assert.equal(m.asset.astronomy,source.taxonomy?.collection==='astronomy');
      if (source.viewProfile?.molecularViews) assert.equal(m.asset.taxonomy.scale,'molecular');
    }
  }
  assert.deepEqual(ids(dailyStudioModels([...PUBLIC_STUDIO_MODELS].reverse())),ids(home));
  assert.ok(home.some(m=>m.id==='insulin-4f1g'));
  assert.ok(home.some(m=>m.id==='active-comet'));
  assert.ok(!home.some(m=>m.id==='human-wrist-cutaway'));
});

test('two full Chicago cycles are deterministic, distinct between placements and exhaustive',()=>{
  for (const models of [home,institute]) {
    let state;
    for (let cycle=0;cycle<2;cycle++) {
      const seen=new Set();
      for(let i=0;i<models.length;i++){
        const now=date(cycle*models.length+i);
        const next=dailySelection(models,now,state);
        state=next.state;
        assert.equal(next.model,getModelOfTheDay(models,now));
        assert.deepEqual(dailySelection(models,now,state),next);
        assert.notEqual(getModelOfTheDay(home,now).id,getModelOfTheDay(institute,now).id);
        seen.add(next.model.id);
      }
      assert.equal(seen.size,models.length);
    }
  }
  assert.equal(getModelOfTheDay([]),null);
  assert.equal(dailySelection([],date(0)).model,null);
});

test('a public addition enters the open cycle without rerolling today, retirement cannot resurrect an ID',()=>{
  const extra={...PUBLIC_STUDIO_MODELS[0],id:'new-entry',thumbnailURL:'/studio/anatomy/library-thumbnails/new-entry.webp'};
  const grown=dailyStudioModels([extra,...PUBLIC_STUDIO_MODELS]);
  assert.equal(grown.length,home.length+1);
  const {state}=dailySelection(home,date(10));
  let current=dailySelection(grown,date(10),state);
  assert.equal(current.model.id,home[10].id);
  const kept=grown.filter(m=>m.id!==home[11].id);
  const seen = new Set(ids(home.slice(0,11)));
  for(let i=11;i<=home.length-1;i++){
    current=dailySelection(kept,date(i),current.state);
    assert.ok(!seen.has(current.model.id));
    seen.add(current.model.id);
  }
  assert.equal(current.model.id,'new-entry');
  assert.deepEqual([...seen].sort(),ids(kept).sort());
  assert.ok(kept.includes(dailySelection(kept,date(25),{order:['private'],day:0,index:0}).model));
});

test('private, incomplete, duplicate and broken records never become new cards',()=>{
  const model={...PUBLIC_STUDIO_MODELS[0],id:'candidate',thumbnailURL:'/studio/anatomy/library-thumbnails/model.webp'};
  for (const change of [{deliveryApproved:false},{rights:{}},{publicationApproved:false},{deliveryScope:'loopback-admin-only'},
    {sourceSHA256:''},{deliveryURL:'//outside.com/a.glb'},{thumbnailURL:null},{broken:true},{scheduled:true},
    {thumbnailURL:'https://outside.com/test.png'},{thumbnailURL:'/studio/anatomy/missing.png'},{byteBudget:0}]){
    assert.deepEqual(dailyStudioModels([{...model,...change}]),[]);
  }
  assert.equal(dailyStudioModels([model,model]).length,1);
});

test('Chicago midnight includes spring and fall time changes',()=>{
  for(const [before, after] of [['2026-12-13T05:59:59.999Z','2026-12-13T06:00:00.000Z'],
    ['2027-03-14T06:00:00Z','2027-03-15T05:00:00.000Z'],['2027-11-07T05:00:00Z','2027-11-08T06:00:00.000Z']]){
    assert.equal(new Date(getNextChicagoMidnight(new Date(before))).toISOString(),after);
    assert.notEqual(getModelOfTheDay(home,new Date(before)),getModelOfTheDay(home,new Date(after)));
  }
});

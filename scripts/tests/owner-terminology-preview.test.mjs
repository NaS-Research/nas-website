import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadOwnerTerminology } from '../../src/lib/ownerTerminology.mjs';
import { createTerminologyIndex } from '../../src/lib/medicalTerminologyIndex.mjs';

const user = {id:'dddddddd-dddd-4ddd-addd-dddddddddddd',is_anonymous:false,email_confirmed_at:'2026-01-01',app_metadata:{role:'admin'}};

test('unauthenticated, rejected and other authenticated sessions never query preview content', async () => {
  for (const [data,error] of [[null,null],[{user},new Error('revoked')],[{user},null],[{user:{...user,is_anonymous:true}},null]]) {
    let accessed=false;
    assert.equal(await loadOwnerTerminology(async()=>({
      auth:{getUser:async()=>({data,error})},
      from(){accessed=true;throw new Error('blocked');},
    })),null);
    assert.equal(accessed,false);
  }
  assert.equal(await loadOwnerTerminology(async()=>{throw new Error('unavailable');}),null);
});

test('public learning interface works from supplied data alone', () => {
  const terms=[
    {id:'prefix',term:'First',system:'Example',definition:'Example definition',parts:[['part','Root','Meaning']],aliases:['alternate']},
    {id:'second',term:'Second',system:'Other',definition:'Other definition',parts:[['part','Root','Meaning']],aliases:[]},
  ];
  const index=createTerminologyIndex(terms,{prefix:'second'});
  assert.deepEqual(index.findMedicalTerms(' ALTÉRNATE '),[terms[0]]);
  assert.deepEqual(index.findMedicalTerms('part','Other','part'),[terms[1]]);
  assert.deepEqual(index.relatedTerms('prefix'),[terms[1]]);
  assert.deepEqual(index.validSavedTerms(['prefix','unrecognized','prefix']),['prefix']);
  assert.equal(index.wordPartIndex[0].count,2);
});

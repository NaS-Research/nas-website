import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isTerminologyAudioId,terminologyAudioKey} from '../../src/lib/terminologyAudioS3.mjs';

test('private audio keeps legacy paths and accepts stable dictionary slugs',()=>{
 const digest='a'.repeat(64);
 for(const id of ['word','two-words','a-1-b','abc4','a'.repeat(40)]){
  assert.equal(isTerminologyAudioId(id),true);
  assert.equal(terminologyAudioKey(id,digest),'terminology-audio/'+id+'/'+digest+'.mp3');
 }
 for(const id of [null,[],1,'','4abc','a--b','b-','-c','A','a/b','a..b','a%2fb','a b','a\n','a'.repeat(41)]){
  assert.equal(isTerminologyAudioId(id),false);
  assert.throws(()=>terminologyAudioKey(id,digest));
 }
 assert.throws(()=>terminologyAudioKey('a-b','../bad'));
});

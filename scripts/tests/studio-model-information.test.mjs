
import test from 'node:test';
import assert from 'node:assert/strict';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import entries from '../../src/lib/anatomy-studio/model-information-records.mjs';
import {isSafeStudioSourceHref,validateStudioModelInformation} from '../../src/lib/anatomy-studio/model-information-schema.mjs';

const ids=PUBLIC_STUDIO_MODELS.map(model=>model.id);
test('every published model has exactly one complete cited record; no private entry is included',()=>{
 const records=validateStudioModelInformation(entries,ids);
 assert.deepEqual(Object.keys(records).sort(),[...ids].sort());
 assert(Object.isFrozen(records));
 for(const id of ids){
  assert(Object.isFrozen(records[id]),id);
  assert(Object.isFrozen(records[id].facts),id);
  assert(Object.isFrozen(records[id].sources),id);
 }
});
const href='https://science.nasa.gov/moon/facts/';
const original={subtitle:'A test subtitle.',watchFor:'Look for a test feature.',observed:'A measured description.',illustrated:'A simplified description.',facts:
 ['first','second','third'].map(label=>({label,value:`A short ${label} fact`,sourceHref:href})),
 sources:[{label:'NASA',href}]};
const one=value=>[['moon',{...original,...value}]];
test('coverage checks reject missing, extra and duplicate IDs',()=>{
 assert.throws(()=>validateStudioModelInformation(one({}),['moon','earth']),/missing \[earth\]/);
 assert.throws(()=>validateStudioModelInformation(one({}),[]),/extra \[moon\]/);
 assert.throws(()=>validateStudioModelInformation([...one({}),...one({})]),/duplicate Studio model/);
});
test('facts and scopes fail closed on duplicate labels, repeated scopes and missing prose',()=>{
 assert.throws(()=>validateStudioModelInformation(one({facts:[...original.facts,{...original.facts[0],label:'First'}]})),/duplicate fact/);
 assert.throws(()=>validateStudioModelInformation(one({facts:[...original.facts,{...original.facts[0],label:'Distinct label'}]})),/duplicate fact/);
 assert.throws(()=>validateStudioModelInformation(one({observed:' '})),/scopes/);
 assert.throws(()=>validateStudioModelInformation(one({illustrated:original.observed})),/scopes/);
 assert.throws(()=>validateStudioModelInformation(one({facts:original.facts.slice(0,2)})),/expected 3/);
});
test('unsafe URL shapes and duplicate source links cannot ship',()=>{
 for(const value of ['javascript:alert(1)','//science.nasa.gov','http://science.nasa.gov','https://localhost/a','https://example.local/a','https://127.0.0.1/a','https://[::1]/a','https://x@y.gov/a','https://nasa.gov:444/x','https://x.gov/\nlink','https://x.gov\\foo'])assert(!isSafeStudioSourceHref(value),value);
 assert(isSafeStudioSourceHref('https://doi.org/10.1029/2022JE007218'));
 assert.throws(()=>validateStudioModelInformation(one({sources:[...original.sources,{label:'NASA again',href}]})),/duplicate source/);
 assert.throws(()=>validateStudioModelInformation(one({sources:[{label:'Unsafe',href:'http://example.com'}]})),/invalid source row/);
 assert.throws(()=>validateStudioModelInformation(one({sources:[{label:'Different source',href:'https://science.nasa.gov/sun/facts/'}]})),/citation omitted/);
});

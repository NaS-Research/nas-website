import test from 'node:test';
import assert from 'node:assert/strict';
import {signPreviews, chooseSign} from '../../src/lib/member/clinical-previews.mjs';
import {getClinicalExample} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';

test('Institute pairs use exact published sign assets and case links',()=>{
 const pool=signPreviews();
 assert(pool.some(s=>s.id==='horizontal-jerk-nystagmus'&&!s.views));
 assert(pool.some(s=>s.id==='urticaria'&&s.views));
 for(const s of pool) {
   const record=getClinicalExample(s.id);
   assert.equal(record.title,s.title);
   assert.equal(s.href,'/institute/clinical-signs?case='+s.id);
   if(s.views)assert.deepEqual(s.views,record.media.views.map(({label,alt,asset})=>({label,alt,asset})));
 }
});
test('A visit excludes the preceding card when possible and reaches all remaining cards',()=>{
 const examples=[{id:'one'},{id:'two'},{id:'three'}];
 for(const prev of examples){
   const eligible=examples.filter(s=>s!==prev);
   for(const [i,expected] of eligible.entries())assert.equal(chooseSign(examples,prev.id,()=>i/2),expected);
 }
 assert.equal(chooseSign([],''),null);
 assert.equal(chooseSign(examples.slice(0,1),'one'),examples[0]);
});
test('No preview for drafts, rejected signs or incomplete and mismatched views',()=>{
 const r=getClinicalExample('urticaria');
 const [a,b]=r.media.views;
 for(const flags of [{private:true},{draft:true},{approved:false},{scheduled:true},{status:'rejected'},{published:false}]){
   assert.deepEqual(signPreviews([{...r,...flags}]),[]);
 }
 for(const views of [[a],[a,a],[a,{...b,broken:true}],[a,{...b,asset:'/clinical-signs/other/b.jpg'}],[a,{...b,asset:'/clinical-signs/urticaria/placeholder.png'}]]) {
   assert.deepEqual(signPreviews([{...r,media:{...r.media,views}}]),[]);
 }
 assert.equal(signPreviews([r,r]).length,1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {signPreviews, chooseSign} from '../../src/lib/member/clinical-previews.mjs';
import {getClinicalExample} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';

test('Only the reviewed, matching eye animation is eligible on the homepage',()=>{
 const signs=signPreviews();
 assert.deepEqual(signs.map(s=>s.id),['horizontal-jerk-nystagmus']);
 assert.equal(signs[0].renderer,'gaze');
 assert.equal(signs[0].href,'/institute/clinical-signs?case=horizontal-jerk-nystagmus');
 assert.equal(signs[0].title,getClinicalExample(signs[0].id).title);
 assert.equal(chooseSign(signs,'urticaria'),signs[0]);
});
test('A published comparison or a copied animation does not confer homepage approval',()=>{
 const hives=getClinicalExample('urticaria');
 assert.equal(hives.title,'Hives');
 assert.equal(hives.media.views.length,2);
 const gaze=getClinicalExample('horizontal-jerk-nystagmus');
 for(const id of ['urticaria','peripheral-edema','trousseau-sign-of-latent-tetany','new-sign']){
   assert.deepEqual(signPreviews([{...hives,id,approved:true},{...gaze,id,approved:true}]),[]);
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
test('Drafts, scheduled or mismatched animations stay out of rotation',()=>{
 const r=getClinicalExample('horizontal-jerk-nystagmus');
 for(const flags of [{private:true},{draft:true},{approved:false},{scheduled:true},{status:'rejected'},{published:false}]){
   assert.deepEqual(signPreviews([{...r,...flags}]),[]);
   assert.deepEqual(signPreviews([{...r,media:{...r.media,...flags}}]),[]);
 }
 for(const changes of [{type:'comparison'},{rig:'different'},{waveform:'unreviewed'},{broken:true}]){
   assert.deepEqual(signPreviews([{...r,media:{...r.media,...changes}}]),[]);
 }
 assert.equal(signPreviews([r,r]).length,1);
});

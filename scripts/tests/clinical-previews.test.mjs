import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {signPreviews, chooseSign} from '../../src/lib/member/clinical-previews.mjs';
import {getClinicalExample} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';

test('Only Nystagmus is approved for the Institute homepage, including return visits',()=>{
 const signs=signPreviews();
 assert.deepEqual(signs.map(s=>s.id),['horizontal-jerk-nystagmus']);
 const [gaze]=signs;
 assert.equal(gaze.renderer,'gaze');
 assert.equal(gaze.title,getClinicalExample(gaze.id).title);
 assert.equal(gaze.href,'/institute/clinical-signs?case='+gaze.id);
 for(const previous of [null,gaze.id,'peripheral-edema','urticaria']){
   for(const random of [0,.5,.9999]) assert.equal(chooseSign(signs,previous,()=>random),gaze);
 }
});
test('Peripheral edema retains its full comparison without homepage approval',()=>{
 const ankle=getClinicalExample('peripheral-edema');
 assert.deepEqual(signPreviews([ankle]),[]);
 assert.deepEqual(ankle.media.views.map(view=>createHash('sha256').update(
   readFileSync(new URL('../../public'+view.asset,import.meta.url))).digest('hex')),[
    'e4248284f525552bccd2061dacb3ee65fd4b97f0a447c10100c6e64581f57f39',
    'e41e887f60c7e8c56953ee9b10a6a5e393d1d44ca41445eb02a0521044776f4a']);
});
test('A missing, private, reversed or replaced comparison cannot rotate',()=>{
 const r=getClinicalExample('peripheral-edema'),[a,b]=r.media.views;
 for(const views of [[],[a],[a,null],[b,a],[a,{...b,private:true}],[{...a,asset:b.asset},b]]){
   assert.deepEqual(signPreviews([{...r,media:{...r.media,views}}]),[]);
 }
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

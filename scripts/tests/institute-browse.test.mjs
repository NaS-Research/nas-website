import {test} from 'node:test';
import {register} from 'node:module';
import {readFileSync, statSync} from 'node:fs';
import assert from 'node:assert/strict';
register('../learning-catalog-loader.mjs', import.meta.url);
const {publicLearningModules,shuffledLearningModules}=await import('../../src/lib/publicLearningModules.mjs');
const {browsePair, memberBrowsePair}=await import('../../src/lib/member/institute-browse.mjs');
const {dailyDrugProfiles}=await import('../../src/lib/member/daily-drugs.mjs');
const {coreDrugs}=await import('../../src/data/drugLibrary.js');
const {profileCovers}=await import('../../src/data/drugProfileCovers.mjs');
const a=await import('../../src/app/learn/albuterol/progress.mjs');

const item=module=>({href:'/institute/'+module,type:'Module'});
const pool=['saliva','respiratory','saturn-rings','lipoproteins'].map(item);
const row=({href},completed=3)=>({module:href.slice('/institute/'.length),completed,total:3});
const done=pool.map(m=>row(m));
test('Every published module can appear in either position without replacement',()=>{
 const all=new Set(publicLearningModules.map(m=>m.href));
 const first=new Set(), second=new Set();
 const initial=shuffledLearningModules();
 for(let i=0;i<initial.length;i++){
  const ordered=initial.slice(i).concat(initial.slice(0,i));
  const pair=browsePair(ordered);
  assert.deepEqual(pair,browsePair(ordered));
  assert.notEqual(pair[0].href,pair[1].href);
  first.add(pair[0].href);second.add(pair[1].href);
 }
 assert.deepEqual(first,all);assert.deepEqual(second,all);
});
test('Prefer unfinished and unstarted. Fill only vacant places with finished modules',()=>{
 const [x,y,z,w]=pool;
 assert.deepEqual(browsePair(pool),[x,y]);
 assert.deepEqual(browsePair(pool,[done[0],done[1],row(z,1)]),[z,w]);
 assert.deepEqual(browsePair(pool,done.slice(0,3)),[w,x]);
 assert.deepEqual(browsePair(pool,done),[x,y]);
 assert.deepEqual(browsePair(pool,[{...done[0],hidden:true},done[1],done[2]]),[w,y]);
 assert.deepEqual(browsePair([x,x,y],[{module:'saliva',hidden:true}]),[y]);
 assert.deepEqual(browsePair([]),[]);
 assert.deepEqual(browsePair([x,x,y]),[x,y]);
});
test('Scheduled, unpublished and unrelated records cannot fill a gap',()=>{
 for(const flag of [{hidden:true},{draft:true},{private:true},{unlisted:true},{published:false},{status:'scheduled'},{visibility:'scheduled'},{status:'pending'},{publicationStatus:'unpublished'},{scheduled:true},{type:'Video'},{href:'/account'}]){
  assert.deepEqual(browsePair([{...pool[0],...flag},pool[1]]),[pool[1]]);
 }
});
test('One read under verified account, actual normalized quiz state, no snapshot on cards',async()=>{
 const state=a.ensureQuizzes(a.emptyProgress());
 for(const questions of Object.values(a.quizQuestions(state)))for(const q of questions)state.practices[q.id]=a.recordAnswer(q,q.answer,true);
 state.last='airway-narrowing';
 const catalog=[item('albuterol'),...pool];
 let requests=0;
 const client={from(name){assert.equal(name,'learning_progress');return {select(fields){
  assert.equal(fields,'module,snapshot,hidden');
  return {eq(field,value){requests++; assert.equal(field,'user_id');assert.equal(value,'test-user');
    return {data:[{module:'albuterol',snapshot:state},{module:'saliva',hidden:true}]} }};
 }}}};
 assert.deepEqual(await memberBrowsePair(catalog,client,{id:'test-user'}),pool.slice(1,3));
 assert.deepEqual(await memberBrowsePair(catalog,client,{id:'guest',is_anonymous:true}),catalog.slice(0,2));
 assert.equal(requests,1);
 assert.deepEqual(await memberBrowsePair(catalog,{from(){throw Error('offline')}},{id:'test-user'}),catalog.slice(0,2));
});
const drug=n=>({slug:'drug-'+n,generic:'sample '+n,category:'Example',therapeuticClass:'Example'});
const art=n=>({src:'/learn/drug-'+n+'.webp'});
const make=n=>{const list=Array.from({length:n},(_,i)=>drug(i));return [list,Object.fromEntries(list.map(({slug},i)=>[slug,art(i)]))]};
const when=new Date('2026-12-21T06:00:00Z');
const draw=(date,...args)=>dailyDrugProfiles(new Date(date),...args).slice(0,3).map(d=>d.slug);
test('All current exact Drug Library cover registrations are reachable',()=>{
 const picks=dailyDrugProfiles(when);
 assert.deepEqual(picks.map(d=>d.slug).sort(),coreDrugs.filter(d=>profileCovers[d.slug]).map(d=>d.slug).sort());
 for(const p of picks)assert.equal(p.cover,profileCovers[p.slug].src);
});
test('Same Chicago day, new day, summer time, and DST boundaries',()=>{
 const args=make(8);
 for(const moment of ['2026-12-21T06:00:00Z','2026-07-21T05:00:00Z','2026-11-01T05:00:00Z','2026-03-08T06:00:00Z']){
  const time=Date.parse(moment);
  assert.deepEqual(draw(time,...args),draw(time+21*3600000,...args));
  assert.notDeepEqual(draw(time,...args).sort(),draw(time-1,...args).sort());
 }
});
test('No duplicates, repeat sets or missing profiles as the eligible pool grows',()=>{
 for(const size of [0,1,2,3,4,5,6,7,9,14,30,105]){
  const args=make(size),counts=new Map();
  let prior;
  for(let d=0;d<Math.max(1,size);d++){
   const result=draw(+when+d*86400000,...args);
   assert.equal(new Set(result).size,Math.min(size,3));
   if(prior&&size>3)assert.notDeepEqual([...prior].sort(),[...result].sort());
   if(prior&&size>1)assert.notDeepEqual(prior,result);
   for(const id of result)counts.set(id,1+(counts.get(id)||0));
   prior=result;
  }
  assert.equal(counts.size,size);
  for(const n of counts.values())assert.equal(n,Math.min(3,size));
 }
});
test('No substitute art, generic fallback, broken, unreleased, or duplicate cards',()=>{
 const [list,covers]=make(11);
 delete covers['drug-0'];covers['drug-1'].src='/learn/placeholder.png';
 covers['drug-2'].approved=false;list[3].private=true;list[4].published=false;
 covers['drug-5'].broken=true;covers['drug-6'].src='/learn/drug-library-lineup.png';
 list[7].status='scheduled';list[8].draft=true;covers['drug-9'].src='/learn/default.jpg';
 assert.deepEqual(draw(when,[...list,list[10]],covers),['drug-10']);
});


test('every local Institute module cover and responsive size resolves to its asset', () => {
 const privateCover = '/learn/insulin/cover';
 for (const {href,cover} of publicLearningModules) {
  const sources = [cover.src,cover.thumbnail,cover.guestSrc,
   ...String(cover.srcSet ?? '').split(',').map(candidate=>candidate.trim().split(/\s+/)[0])];
  for (const src of new Set(sources.filter(src=>src?.startsWith('/')))) {
   if (src.startsWith('/learn/heart/art/')) {
    assert.equal(href,'/institute/heart');
    const root = new URL('../../src/app/learn/heart/',import.meta.url);
    assert.match(readFileSync(new URL('art/[name]/route.js',root),'utf8'),/!await memberClient\(\)/);
    assert.ok(statSync(new URL('plates/'+src.split('/').pop(),root)).size>0);
    assert.ok(cover.guestSrc);
   } else if (src === '/learn/pharmacy-practice/media/counter.webp') {
    assert.equal(href,'/institute/pharmacy-practice');
    const root = new URL('../../src/app/learn/pharmacy-practice/',import.meta.url);
    const handler = readFileSync(new URL('media/[asset]/route.js',root),'utf8');
    assert.match(handler,/!await memberClient\(\)/);
    assert.match(handler,/_assets\/counter\.webp/);
    assert.ok(statSync(new URL('_assets/counter.webp',root)).size>0);
    assert.ok(cover.guestSrc);
   } else if (src === privateCover) {
    assert.equal(href,'/institute/insulin');
    const handler = readFileSync(new URL('../../src/app'+src+'/route.js',import.meta.url),'utf8');
    assert.match(handler,/await memberClient\(\)/);
    assert.ok(cover.guestSrc);
   } else {
    assert.ok(statSync(new URL('../../public'+src,import.meta.url)).size > 0, href + ': ' + src);
   }
  }
 }
 const particle = publicLearningModules.find(module=>module.href === '/institute/lipoproteins').cover.src;
 assert.match(readFileSync(new URL('../../public'+particle,import.meta.url),'utf8'),/<svg\b/);
});

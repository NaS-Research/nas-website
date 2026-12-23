import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {PATH,sections,entry} from '../../src/app/learn/heart/catalog.mjs';
import {questions} from '../../src/app/learn/heart/questions.mjs';
import * as api from '../../src/app/learn/heart/progress.mjs';
import {lessons,course,glossary,resources,sources} from '../../src/app/learn/heart/course.mjs';
import {instituteReturnPath} from '../../src/lib/auth/institute-access.mjs';
import {publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
register('../learning-catalog-loader.mjs',import.meta.url);
const {normalize}=await import('../../src/lib/learning/summary.mjs');
const {publicLearningModules}=await import('../../src/lib/publicLearningModules.mjs');
const text=path=>readFileSync(new URL('../../src/'+path,import.meta.url),'utf8');
const file=p=>text('app/learn/heart/'+p);
test('Heart is listed once and uses the current Institute member routes',()=>{
  assert.equal(publicLearningModules.filter(x=>x.href===entry.href).length,1);
  assert.equal(PATH,'/institute/heart');
  assert.match(file('page.jsx'),/if\(!client\) notFound/);
  assert.match(file('access.js'),/!data.user.is_anonymous/);
  assert.match(file('art/[name]/route.js'),/!await memberClient\(\)/);
  assert.match(file('art/[name]/route.js'),/private, no-store/);
  assert.match(text('proxy.js'),/'\/institute\/heart'/);
  assert.ok(file('Journey.jsx').includes('companionUrl:"https://www.youtube.com/watch?v=oyJ4lC0SDy8"'));
  assert.doesNotMatch(file('Journey.jsx')+file('HeartLab.jsx'),/<video|<audio|autoplay/i);
  for(const id of sections)assert.equal(instituteReturnPath(PATH+'#'+id),PATH+'#'+id);
});
test('both routes have a source, a real model and the gas exchange link',()=>{
  assert.equal(lessons.length,4);
  assert.deepEqual(lessons.map(x=>x.objective),course.objectives);
  assert(sources.some(x=>x[1]==='https://www.nhlbi.nih.gov/health/heart/blood-flow'));
  assert(resources.some(x=>x[1]==='/institute/respiratory#exchange'));
  assert(publicStudioSearchRecords.some(r=>resources.some(x=>x[1]==='https://nasresearch.bio'+r.href)));
  const words=Object.values(glossary).flat().map(x=>x[0].toLowerCase());
  for(const term of ['atrium','ventricle','septum','valve','aorta','vena cava','artery','vein','oxygenation','pulmonary circulation'])assert(words.includes(term));
});
for(const id of sections)test(id+' draws six different objectives from 18 reviewed questions',()=>{
  const bank=questions[id];
  assert.equal(bank.length,18);
  assert.equal(new Set(bank.map(q=>q.question)).size,18);
  for(let i=0;i<3;i++)assert.equal(bank.filter(q=>q.answer===i).length,6);
  for(let i=0;i<6;i++)assert.equal(bank.filter(q=>q.topic===i).length,3);
  for(const q of bank){
    assert.equal(new Set(q.choices).size,3);
    assert(q.rationale.length>20);
    assert.equal(q.why[q.answer],"");
    q.why.forEach((w,i)=>{if(i!==q.answer)assert(w.length>18,q.id);});
  }
  let seed=5,prev=[];
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const seen=new Set();
  for(let i=0;i<100;i++){
    const ids=api.drawQuiz(id,prev,random);
    assert.equal(ids.length,6);assert(!ids.some(x=>prev.includes(x)));
    assert.equal(new Set(bank.filter(q=>ids.includes(q.id)).map(q=>q.topic)).size,6);
    for(const x of ids)seen.add(x);
    prev=ids;
  }
  assert.equal(seen.size,18);
});
test('resume selects the next unfinished question and ignores untrusted scores',()=>{
  const data={...api.ensureQuizzes(api.emptyProgress()),last:'lungs',visited:['lungs'],saved:true,mastered:true};
  const [q]=api.quizQuestions(data).lungs;
  data.practices[q.id]=api.recordAnswer(q,q.answer,true);
  const {card,state}=normalize('heart',data);
  assert.equal(card.href,'/institute/heart?resume=quiz#lungs');
  assert.equal(card.mastered,false);assert.equal(state.mastered,false);assert.equal(state.saved,true);
  assert.deepEqual(state.sets,data.sets);
  data.practices[q.id].version='stale';
  assert.equal(normalize('heart',data).card.score,0);
});
test('90 percent needs at least 22 of 24, with all answers submitted',()=>{
  for(const n of [21,22,24]){
    const data={...api.ensureQuizzes(api.emptyProgress()),last:'loop',visited:sections,saved:true};
    const set=Object.values(api.quizQuestions(data)).flat();
    set.forEach((q,i)=>data.practices[q.id]=api.recordAnswer(q,i<n?q.answer:(q.answer+1)%3,true));
    const {card,state}=normalize('heart',data);
    assert.equal(card.mastered,n>=22);assert.equal(card.completed,4);assert.equal(card.score,n);
    assert.equal(card.href,'/institute/heart#review');
    assert.equal(api.masteryResult(state).passed,n>=22);
    const next=api.restartQuiz(state,'lungs');
    assert.equal(next.saved,true);assert.deepEqual(next.visited,sections);
    assert.equal(Object.keys(next.practices).length,18);
  }
});

test('heart words link back to the exact lesson without opening the owner dictionary',async()=>{
  const {heartWords,termHref}=await import('../../src/app/learn/heart/terms.mjs');
  assert.equal(heartWords.length,14);
  assert.equal(new Set(heartWords.map(t=>t.id)).size,14);
  for(const t of heartWords){
    const url=new URL(termHref(t.term),"https://nasresearch.bio");
    assert.equal(url.pathname,"/institute/medical-terminology/glossary");
    assert.equal(url.searchParams.get("q"),t.term);
    assert.equal(url.searchParams.get("module"),"heart");
    assert(sections.some(id=>t.lessonHref===PATH+"#"+id));
  }
  assert.match(text("app/institute/medical-terminology/glossary/page.jsx"),/heart && !await memberClient/);
});

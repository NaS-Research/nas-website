import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {sections,entry} from '../../src/app/learn/insulin/catalog.mjs';
import {questions} from '../../src/app/learn/insulin/questions.mjs';
import * as api from '../../src/app/learn/insulin/progress.mjs';
import {terms,lessons,resources,sources} from '../../src/app/learn/insulin/course.mjs';

register('../learning-catalog-loader.mjs',import.meta.url);
const {normalize}=await import('../../src/lib/learning/summary.mjs');
const {publicLearningModules}=await import('../../src/lib/publicLearningModules.mjs');
const src=path=>readFileSync(new URL('../../src/'+path,import.meta.url),'utf8');
const file=name=>src('app/learn/insulin/'+name);

test('members can discover insulin once and return to a protected lesson',async()=>{
  const {instituteToolPath,instituteReturnPath}=await import('../../src/lib/auth/institute-access.mjs');
  assert.equal(publicLearningModules.filter(e=>e.href===entry.href).length,1);
  assert.equal(instituteToolPath(entry.href),true);
  assert.equal(instituteReturnPath(entry.href+'#signal'),entry.href+'#signal');
  assert.ok(src('proxy.js').includes("'/learn/insulin'"));
  for(const path of ['page.jsx','cover/route.js'])assert.match(file(path),/!await memberClient\(\)/);
  assert.match(file('access.js'),/!data.user.is_anonymous/);
  assert.match(file('access.js'),/auth\.getUser\(\)/);
});
test('three narrated lessons, inline definitions and scoped educational sources',()=>{
  assert.deepEqual(sections,['signal','response','follow-up']);
  assert.equal(lessons.length,3);
  for(const id of sections)assert.ok(terms[id].length>=3);
  assert.ok(sources.some(([,link])=>link==='https://doi.org/10.2337/dc27-S009'));
  for(const [,link] of [...resources,...sources]){
    assert.equal(new URL(link).protocol,'https:');
    assert.doesNotMatch(link,/medical-terminology|youtube|drive\.google/i);
  }
  assert.match(file('Journey.jsx'),/film:null/);
  assert.doesNotMatch(file('Activity.jsx')+file('course.mjs')+file('questions.mjs'),/mg\/dL|mmol\/L|<audio|<video|autoPlay|A1C|units per/i);
  assert.match(file('insulin.css'),/prefers-reduced-motion:no-preference/);
});
for(const section of sections)test(section+' has three alternatives per objective, balanced answer positions and explanations',()=>{
  const list=questions[section];
  assert.equal(list.length,18);
  for(let i=0;i<6;i++)assert.equal(list.filter(q=>q.topic===i).length,3);
  for(let i=0;i<3;i++)assert.equal(list.filter(q=>q.answer===i).length,6);
  assert.equal(new Set(list.map(q=>q.question)).size,18);
  for(const q of list){
    assert.equal(new Set(q.choices).size,3);
    assert.ok(q.rationale.length>24);
    assert.equal(q.why[q.answer],'');
    q.choices.forEach((_,i)=>{if(i!==q.answer)assert.ok(q.why[i].length>20)});
  }
  const orders=new Set();
  let seed=42,prior=[];
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<120;i++){
    const next=api.drawQuiz(section,prior,random);
    assert.equal(next.length,6);
    assert.equal(new Set(next.map(id=>list.find(q=>q.id===id).topic)).size,6);
    assert.ok(next.every(id=>!prior.includes(id)));
    orders.add(next.map(id=>list.find(q=>q.id===id).topic).join(''));
    prior=next;
  }
  assert.ok(orders.size>60);
});
test('saved progress resumes at the first unanswered question and honors the original order',()=>{
  const s=api.ensureQuizzes(api.emptyProgress());
  s.saved=true;s.last='response';s.visited=['signal','response'];
  const q=api.quizQuestions(s).response[0];
  s.practices[q.id]=api.recordAnswer(q,q.answer,true);
  const {card,state}=normalize('insulin',s);
  assert.deepEqual(state.sets,s.sets);
  assert.ok(card.saved);
  assert.equal(card.question,2);
  assert.equal(card.href,'/institute/insulin?resume=quiz#response');
  const next=api.restartQuiz(s,'response');
  assert.deepEqual(next.sets.signal,s.sets.signal);
  assert.ok(next.sets.response.every(id=>!s.sets.response.includes(id)));
});
test('mastery requires a full set and at least 90% correct',()=>{
  const s=api.ensureQuizzes(api.emptyProgress());
  s.visited=sections;s.last=sections[2];
  const qs=Object.values(api.quizQuestions(s)).flat();
  for(let i=0;i<18;i++){
    const q=qs[i];
    s.practices[q.id]=api.recordAnswer(q,(q.answer+(i<2?1:0))%3,true);
    assert.equal(api.masteryResult(s).passed,false);
  }
  assert.equal(normalize('insulin',s).card.mastered,false);
  s.practices[qs[0].id]=api.recordAnswer(qs[0],qs[0].answer,true);
  assert.deepEqual(api.masteryResult(s),{completed:true,correct:17,total:18,passed:true});
  assert.equal(normalize('insulin',s).card.mastered,true);
});
test('the Institute overview points to the English main and the player uses the protected Learn endpoint',()=>{
 const journey=file('Journey.jsx');
 assert.equal(entry.href,'/institute/insulin');
 assert.ok(journey.includes('companionUrl:"https://www.youtube.com/watch?v=I1654iEvpw4"'));
 assert.ok(journey.includes('"/learn/insulin/narration/"+id'));
 assert.ok(!journey.includes('entry.href+"/narration/"'));
});

test('recordings require a verified member before reading the protected row',()=>{
 const route=file('narration/[lesson]/route.js');
 assert.match(route,/if\(!client\) return deny\(\)/);
 assert.match(route,/sections\.includes\(lesson\)/);
 assert.ok(route.indexOf('await memberClient()')<route.indexOf('client.from('));
 assert.match(route,/private, no-store/);
 assert.match(route,/learn_insulin_narration/);
 assert.doesNotMatch(route,/readFile|service_role/i);
 const approved=JSON.parse(file('narration.json'));
 assert.deepEqual(Object.keys(approved).sort(),[...sections].sort());
 sections.forEach((id,i)=>assert.ok(approved[id].startsWith(lessons[i].title+'.')));
});

test('Insulin artwork stays behind sign-in and ships with the server handler',()=>{
 const route=file('cover/route.js');
 assert.match(route,/from "\.\/illustration"/);
 assert.doesNotMatch(route,/process\.cwd|readFile/);
 assert.match(route,/private, no-store/);
 const art=file('cover/illustration.js');
 assert.match(art,/import "server-only"/);
 assert.equal(JSON.parse(art.split('export default ')[1].trim().slice(0,-1)),file('cover.svg'));
 assert.equal(entry.cover.guestSrc,'/favicon.svg');
 assert.match(src('components/learn/LearningCatalog.jsx'),/guestPreview && cover\.guestSrc/);
});

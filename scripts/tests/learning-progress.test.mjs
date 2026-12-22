// node --test scripts/tests/learning-progress.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';

register('../learning-catalog-loader.mjs',import.meta.url);
const {normalize}=await import('../../src/lib/learning/summary.mjs');
const a=await import('../../src/app/learn/albuterol/progress.mjs');
const b=await import('../../src/app/learn/respiratory/progress.mjs');
const {buildModulePractice}=await import('../../src/app/learn/respiratory/questions.mjs');

test('visits do not complete lessons and a partial quiz resumes at its first gap',()=>{
  const state=a.ensureQuizzes(a.emptyProgress()), id='airway-narrowing';
  state.last=id;state.visited=[id];state.mastered=true;
  const qs=a.quizQuestions(state)[id];
  const row=()=>normalize('albuterol',state);
  assert.equal(row().card.mastered,false);
  assert.equal(row().card.completed,0);
  assert.equal(row().card.question,null);
  for(const q of qs)state.practices[q.id]=a.recordAnswer(q,q.answer,true);
  delete state.practices[qs[1].id];
  assert.equal(row().card.question,2);
  assert.deepEqual(row().state.sets,state.sets);
  state.practices[qs[1].id]=a.recordAnswer(qs[1],qs[1].answer,true);
  assert.equal(row().card.completed,1);
  assert.equal(row().card.href,'/institute/albuterol#receptor-signaling');
});
test('the 90% boundary requires all answers and excludes stale scores',()=>{
  const s=b.initial(), sets=buildModulePractice().school;
  const qs=Object.values(sets).flat();
  let x=b.mutate(s,'progress',{section:'case'});
  for(const q of qs)x=b.changeAnswer(x,q,q.answer,true);
  for(let i=0;i<qs.length;i++){
    const row=normalize('respiratory',x);
    assert.equal(row.card.mastered, (qs.length-i)*100>=90*qs.length);
    const q=qs[i];x=b.changeAnswer(x,q,(q.answer+1)%q.choices.length,true);
  }
  assert.equal(normalize('respiratory',x).card.href,'/institute/respiratory#review');
});
test('reflex retains choice order and resumes after feedback',()=>{
  const state={last:0,visited:[0],attempts:{0:{ids:[1,3,7,10,14,16],orders:Array(6).fill([2,0,1]),answers:[2,0],pos:1}}};
  const {card,state:clean}=normalize('withdrawal-reflex',state);
  assert.deepEqual(clean.attempts,state.attempts);
  assert.equal(card.question,3);
  assert.equal(card.href,'/institute/withdrawal-reflex?resume=quiz#detection');
  assert.equal(normalize('__proto__',state),null);
});

test('Milliequivalents appears once and resumes a partially checked conversions quiz',async()=>{
  const meq=await import('../../src/app/learn/milliequivalents/progress.mjs');
  const state=meq.ensureQuizzes(meq.emptyProgress());
  state.last='factors';
  state.visited=['charge','factors'];
  const q=meq.quizQuestions(state).factors[0];
  state.practices[q.id]=meq.recordAnswer(q,q.answer,true);
  const {card}=normalize('milliequivalents',state);
  assert.equal(card.href,'/institute/milliequivalents?resume=quiz#factors');
  assert.equal(card.mastered,false);
  const {publicLearningModules}=await import('../../src/lib/publicLearningModules.mjs');
  assert.equal(publicLearningModules.filter(m=>m.href==='/institute/milliequivalents').length,1);
});

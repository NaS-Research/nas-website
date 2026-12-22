import test from 'node:test';
import assert from 'node:assert/strict';
import {problems,assess,calculate} from '../../src/app/learn/milliequivalents/math.mjs';
import {boards,factors} from '../../src/app/learn/milliequivalents/boards.mjs';
import {questions} from '../../src/app/learn/milliequivalents/questions.mjs';
import {emptyProgress,ensureQuizzes,quizQuestions,readProgress,restartQuiz,masteryResult,recordAnswer} from '../../src/app/learn/milliequivalents/progress.mjs';
test('Board paths retain the original unrounded result and match page 9',()=>{
 for(const [i,b] of boards.entries()){
  let n=Number(b.initial);
  for(const [j] of b.steps.entries()){
    const choices=factors(b,j);
    const correct=choices.filter(f=>f.correct);
    assert.equal(correct.length,1);
    const f=correct[0];
    assert.equal(f.bottom,b.units[j]);assert.equal(f.top,b.units[j+1]);
    n*=Number(f.num.replace(',',''))/Number(f.den);
    assert.equal(new Set(choices.map(f=>[f.num,f.top,f.den,f.bottom].join(' '))).size,3);
  }
  assert.equal(n.toPrecision(3),['7.50','882'][i]);
 }
});
test('Independent rational checks for Mg, Cl, reverse Mg and sodium',()=>{
 for(const [i,n] of [183000/20330,117600/14701,40660/100,71000/14204].entries()){
  const p=problems[i],a=calculate(p);
  assert.ok(Math.abs(n-a.result)<1e-10);
  assert.equal(a.rounded,['9.00','8.00','407','5.00'][i]);
  for(const s of [String(n),a.rounded,String(Number(a.rounded))])assert.ok(assess(p,s,a.target).ok);
  assert.ok(!assess(p,'',a.target).ok);
  assert.ok(!assess(p,'0',a.target).ok);
 }
});
test('Feedback identifies the conversion step',()=>{
 const [p,c,r]=problems;
 for(const s of ['9','9.0','9.000','9,00',' 9e0 ','9 mEq Mg2+','9.00 mEq Mg²⁺'])assert.ok(assess(p,s,'mEq Mg²⁺').ok,s);
 for(const [sample,x,u,pattern] of [[p,'4.50','mEq Mg²⁺',/charge factor/],[p,'19.22','mEq Mg²⁺',/waters/],[p,'9','mmol Mg²⁺',/unit/],[p,'9','mEq MgCl₂·6H₂O',/substance/],[p,'75.3','mEq Mg²⁺',/whole salt/],[p,'9000','mEq Mg²⁺',/1,000/],[r,'190.42','mg MgCl₂·6H₂O',/waters/],[c,'4','mEq Cl⁻',/two/]]){
   const response=assess(sample,x,u);assert(!response.ok);assert.match(response.message,pattern);
 }
});
test('Topics, randomized retakes, resume, and 90% mastery',()=>{
 const state=ensureQuizzes(emptyProgress()),retake=restartQuiz(state);
 for(const [id,list] of Object.entries(questions)){
  assert.equal(list.length,18);assert.equal(state.sets[id].length,6);
  assert.equal(new Set(list.map(q=>q.question)).size,18);
  assert(state.sets[id].every(q=>!retake.sets[id].includes(q)));
  for(const q of list)assert.equal(new Set(q.choices).size,3);
 }
 const all=Object.values(quizQuestions(state)).flat();
 all.forEach((q,i)=>state.practices[q.id]=recordAnswer(q,i<16?q.answer:(q.answer+1)%3,true));
 assert(!masteryResult(state).passed);
 state.practices[all[16].id]=recordAnswer(all[16],all[16].answer,true);
 assert(masteryResult(readProgress(JSON.stringify(state))).passed);
});

test('Rounding is tied to the calculated value and units must agree',()=>{
 const [p,,r]=problems;
 assert(!assess(r,'406.2','mg MgCl₂·6H₂O').ok);
 assert(assess(r,'406.60 mg MgCl2.6H2O','').ok);
 assert(assess(p,'9.0015','mEq Mg²⁺').ok);
 assert(!assess(p,'8.998','mEq Mg²⁺').ok);
 assert(!assess(p,'9 mEq Mg2+','mmol Mg²⁺').ok);
});

import {instituteToolPath} from '../../src/lib/auth/institute-access.mjs';
import {entry,sections} from '../../src/app/learn/milliequivalents/catalog.mjs';
import {glossary,resources} from '../../src/app/learn/milliequivalents/course.mjs';
import {readFileSync} from 'node:fs';
test('Institute access covers the page and resources, with definitions available in all three lessons',()=>{
  assert(instituteToolPath(entry.href));
  assert(readFileSync(new URL('../../src/proxy.js',import.meta.url),'utf8').includes("'"+entry.href+"'"));
  assert.deepEqual(Object.keys(glossary),sections);
  assert.deepEqual(resources.map(([,url])=>url).filter(url=>url.startsWith('/')),
    ['/institute/drug-library/sodium-salts','/institute/drug-library/calcium']);
  for(const terms of Object.values(glossary)){
    assert(terms.some(([term])=>term.includes('mEq')));
    assert(terms.every(([term,definition])=>term && definition));
  }
});

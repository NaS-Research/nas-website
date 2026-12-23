import test from "node:test";
import assert from "node:assert/strict";
import {sections} from "../../src/app/learn/pharmacy-practice/catalog.mjs";
import {questions} from "../../src/app/learn/pharmacy-practice/questions.mjs";
import {lessons,teaching} from "../../src/app/learn/pharmacy-practice/course.mjs";
import {emptyProgress, ensureQuizzes, quizQuestions, readProgress, recordAnswer, restartQuiz, masteryResult} from "../../src/app/learn/pharmacy-practice/progress.mjs";

test("Each pharmacy lesson has six topics, three questions per topic and a fresh retake", () => {
  const seen = new Set();
  const first = ensureQuizzes(emptyProgress());
  const second = restartQuiz(first);
  assert.equal(lessons.length,6);
  for (const [i, id] of sections.entries()) {
    assert.ok(teaching[id].before.length && teaching[id].after.length && lessons[i].sources.length);
    assert.equal(questions[id].length,18);
    for(const q of questions[id]){
      assert.ok(!seen.has(q.id));
      seen.add(q.id);
      assert.equal(new Set(q.choices).size,3);
      assert.ok(q.question && q.choices[q.answer] && q.rationale);
    }
    for (const state of [first,second]) {
      const quiz = quizQuestions(state)[id];
      assert.equal(quiz.length,6);
      assert.equal(new Set(quiz.map(q=>q.topic)).size,6);
      for(const q of quiz) assert.equal(questions[id].filter(other=>other.topic===q.topic).length,3);
    }
    assert.ok(first.sets[id].every(q=>!second.sets[id].includes(q)));
  }
  assert.equal(seen.size,108);
});

test("Explore further only exposes exact existing resources and keeps every lesson's citations", () => {
  assert.deepEqual(lessons.map(lesson=>lesson.resources.map(([,href])=>href)),[
    ['/institute/drug-library/acetaminophen'],[],[],['/institute/albuterol'],[],['/institute/drug-library/acetaminophen']
  ]);
  assert.deepEqual(lessons.map(lesson=>lesson.sources.length),[2,2,2,3,3,3]);
});

test("Pharmacy review requires complete answers and 90 percent after storage round trip", () => {
  const state = ensureQuizzes(emptyProgress());
  const all = Object.values(quizQuestions(state)).flat();
  const read = () => masteryResult(readProgress(JSON.stringify(state)));
  for (const [i,q] of all.entries()) {
    state.practices[q.id] = recordAnswer(q,i<32?q.answer:(q.answer+1)%3,true);
  }
  assert.deepEqual(read(), {completed:true,correct:32,total:36,passed:false});
  const q=all[32];
  state.practices[q.id]=recordAnswer(q,q.answer,true);
  assert.deepEqual(read(), {completed:true,correct:33,total:36,passed:true});
  delete state.practices[all[35].id];
  assert.equal(read().passed,false);
});

import {USUAL, SLOW, UNTIL, doseTimes, remaining, trajectory} from "../../src/app/learn/pharmacy-practice/clearance.mjs";

test("The visual model shows four equal jumps with slower decay and less accumulation over longer intervals",()=>{
  const short=doseTimes(18), long=doseTimes(30);
  for(const times of [short,long]) {
    for(const half of [USUAL,SLOW]){
      const trace=trajectory(times,half);
      assert.equal(trace.at(-1)[0],UNTIL);
      for(const time of times){
        const steps=trace.filter(([t])=>t===time);
        assert.equal(steps.length,2);
        assert.ok(Math.abs(steps[1][1]-steps[0][1]-1)<1e-9);
        assert.equal(steps[0][1],remaining(times,half,time,true));
        assert.equal(steps[1][1],remaining(times,half,time));
      }
      assert.ok(remaining(long,half,long[3],true)<remaining(short,half,short[3],true));
    }
    for(let t=1;t<=UNTIL;t++)assert.ok(remaining(times,SLOW,t)>remaining(times,USUAL,t));
  }
});

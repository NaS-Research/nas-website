// Server only. Rebuild the card from the module's own validated answers and question order.
import {buildModulePractice} from '../../app/learn/respiratory/questions.mjs';
import {readModuleProgress, MODULE_TRACK} from '../../app/learn/respiratory/progress.mjs';
import {sections as respiratory, sectionTitles} from '../../app/learn/respiratory/catalog.mjs';
import {readProgress as readReflex, sections as reflex} from '../../app/learn/withdrawal-reflex/catalog.mjs';
import reflexLessons from '../../app/learn/withdrawal-reflex/lessons.json' with {type:'json'};
import * as api0 from '../../app/learn/albuterol/progress.mjs';
import {sections as sections0} from '../../app/learn/albuterol/catalog.mjs';
import {lessons as lessons0} from '../../app/learn/albuterol/course.mjs';
import * as api1 from '../../app/learn/saliva/progress.mjs';
import {sections as sections1} from '../../app/learn/saliva/catalog.mjs';
import {lessons as lessons1} from '../../app/learn/saliva/course.mjs';
import * as api2 from '../../app/learn/saturn-rings/progress.mjs';
import {sections as sections2} from '../../app/learn/saturn-rings/catalog.mjs';
import {lessons as lessons2} from '../../app/learn/saturn-rings/course.mjs';
import * as api3 from '../../app/learn/lipoproteins/progress.mjs';
import {sections as sections3} from '../../app/learn/lipoproteins/catalog.mjs';
import {lessons as lessons3} from '../../app/learn/lipoproteins/course.mjs';
import * as insulin from '../../app/learn/insulin/progress.mjs';
import {sections as insulinSections} from '../../app/learn/insulin/catalog.mjs';
import {lessons as insulinLessons} from '../../app/learn/insulin/course.mjs';
import * as meq from '../../app/learn/milliequivalents/progress.mjs';
import {sections as meqSections} from '../../app/learn/milliequivalents/catalog.mjs';
import {lessons as meqLessons} from '../../app/learn/milliequivalents/course.mjs';
import * as rx from '../../app/learn/pharmacy-practice/progress.mjs';
import {sections as rxSections} from '../../app/learn/pharmacy-practice/catalog.mjs';
import {lessons as rxLessons} from '../../app/learn/pharmacy-practice/course.mjs';
import * as pgx from '../../app/learn/pharmacogenomics/progress.mjs';
import {sections as pgxSections} from '../../app/learn/pharmacogenomics/catalog.mjs';
import {lessons as pgxLessons} from '../../app/learn/pharmacogenomics/course.mjs';
import {film as pgxFilm} from '../../app/learn/pharmacogenomics/film.mjs';
import * as heart from '../../app/learn/heart/progress.mjs';
import {sections as heartSections} from '../../app/learn/heart/catalog.mjs';
import {lessons as heartLessons} from '../../app/learn/heart/course.mjs';
const guided = new Map([
  ...(pgxFilm ? [['pharmacogenomics', [pgx, pgxSections, pgxLessons]]] : []),
  ['heart', [heart, heartSections, heartLessons]],
  ['pharmacy-practice', [rx, rxSections, rxLessons]],
  ['milliequivalents', [meq, meqSections, meqLessons]],
  ['insulin', [insulin, insulinSections, insulinLessons]],
  ['albuterol', [api0, sections0, lessons0]],
  ['saliva', [api1, sections1, lessons1]],
  ['saturn-rings', [api2, sections2, lessons2]],
  ['lipoproteins', [api3, sections3, lessons3]],
]);
const respiratoryPractice = buildModulePractice();
export function normalize(module, raw) {
  const json = JSON.stringify(raw);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || json.length > 50000) return null;
  let state, last, sections, labels, results;
  if (module === 'withdrawal-reflex') {
    state = readReflex(json);
    sections = reflex;
    labels = reflexLessons.map(l => l.tab);
    last = state.last;
    results = sections.map((_,i) => {
      const a = state.attempts[i];
      const n = a?.answers.length || 0;
      return {done:n===6, hits:a?.answers.filter(v=>v===0).length || 0, count:6, question:a && n<6 ? n+1 : null};
    });
  } else {
    let sets, track;
    if (module === 'respiratory') {
      state = readModuleProgress(json, respiratoryPractice);
      sections = respiratory;
      labels = sectionTitles;
      track = state.tracks[MODULE_TRACK];
      last = sections.indexOf(track.progress.lastSection);
      sets = respiratoryPractice[MODULE_TRACK];
    } else {
      if (!guided.has(module)) return null;
      const [api, ids, lessons] = guided.get(module);
      sections = ids;
      labels = lessons.map(l => l.tab);
      state = api.readProgress(json);
      last = sections.indexOf(state.last);
      track = state;
      sets = api.quizQuestions(state);
    }
    results = sections.map(id => {
      const qs = sets[id], p = track.practices;
      const next = qs.findIndex(q => !p[q.id]?.submitted);
      const started = qs.some(q => p[q.id]);
      const hits = qs.filter(q => p[q.id]?.submitted && p[q.id].answers[q.id] === q.answer).length;
      return {done: qs.length>0 && next===-1, count:qs.length, hits, question:started && next>=0 ? next+1 : null};
    });
  }
  const total = sections.length, completed = results.filter(x=>x.done).length;
  const score = results.reduce((n,x)=>n+x.hits,0), count = results.reduce((n,x)=>n+x.count,0);
  const mastered = completed===total && score*100 >= count*90;
  const started = !!sections[last];

  let index = started ? last : 0;
  if (results[index].done && completed < total) {
    do { index=(index+1)%total; } while (results[index].done);
  }
  const review = completed===total;
  if (guided.has(module)) state.mastered=mastered;
  const question = results[index].question;
  const hash = !started || (review && module==='withdrawal-reflex') ? '' : '#' + (review ? 'review' : sections[index]);
  const href = '/institute/'+module+(question?'?resume=quiz':'')+hash;
  return {state, card:{module, href, started, saved:state.saved, completed, total, mastered, question,
    lesson:review ? 'Module review' : labels[index], lessonNo:index+1, score, count}};
}

import {practiceVersion} from "../member/practice.mjs";

const minQuestions = 6;
export const masteryPercent = 90;

export function createModuleProgress({PATH, sections, questions, maxQuestions = 20, onePerTopic = false}) {
  const questionsById = Object.fromEntries(Object.values(questions).flat().map(question => [question.id, question]));
  const idsBySection = Object.fromEntries(sections.map(section => [section, new Set(questions[section].map(q => q.id))]));
  const emptyProgress = () => ({version: 1, saved: false, visited: [], last: null, practices: {}, sets: {}, mastered: false});

  function drawQuiz(section, previous = [], random = Math.random) {
    const pool = [...idsBySection[section]];
    if (onePerTopic) {
      const topics = [...new Set(questions[section].map(q => q.topic))];
      const picks = topics.map(topic => {
        const choices = questions[section].filter(q => q.topic === topic && !previous.includes(q.id));
        const available = choices.length ? choices : questions[section].filter(q => q.topic === topic);
        return available[Math.floor(random() * available.length)].id;
      });
      for (let i = picks.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i+1));
        [picks[i],picks[j]] = [picks[j],picks[i]];
      }
      return picks;
    }
    const count = minQuestions + Math.floor(random() * (maxQuestions - minQuestions + 1));
    for (let index = 0; index < count; index++) {
      const pick = index + Math.floor(random() * (pool.length - index));
      [pool[index], pool[pick]] = [pool[pick], pool[index]];
    }
    const selected = pool.slice(0, count);
    if (previous.length === count && selected.every(id => previous.includes(id))) {
      selected[count - 1] = pool[count];
    }
    return selected;
  }

  function ensureQuizzes(state) {
    if (sections.every(section => state.sets[section])) return state;
    const sets = Object.fromEntries(sections.map(section => [section, state.sets[section] ?? drawQuiz(section)]));
    return {...state, sets};
  }

  function quizQuestions(state) {
    return Object.fromEntries(sections.map(section => [
      section, (state.sets[section] ?? []).map(id => questionsById[id]),
    ]));
  }

  function restartQuiz(state, section) {
    const sets = {...state.sets};
    const practices = {...state.practices};
    for (const id of section ? [section] : sections) {
      sets[id] = drawQuiz(id, sets[id]);
      for (const questionId of idsBySection[id]) delete practices[questionId];
    }
    return {...state, sets, practices};
  }

  function masteryResult(state) {
    const bySection = quizQuestions(state);
    const all = Object.values(bySection).flat();
    const completed = sections.every(section => bySection[section].length >= minQuestions) &&
      all.every(q => state.practices[q.id]?.submitted);
    const correct = all.filter(q => state.practices[q.id]?.submitted &&
      state.practices[q.id].answers[q.id] === q.answer).length;
    const passed = completed && correct * 100 >= all.length * masteryPercent;
    return {completed, correct, total: all.length, passed};
  }

  function readProgress(raw) {
    const state = emptyProgress();
    if (!raw || raw.length > 50000) return state;
    let stored;
    try { stored = JSON.parse(raw); } catch { return state; }
    if (stored?.version !== 1) return state;

    state.saved = stored.saved === true;
    state.visited = sections.filter(section => Array.isArray(stored.visited) && stored.visited.includes(section));
    if (state.visited.includes(stored.last)) state.last = stored.last;
    for (const section of sections) {
      const ids = stored.sets?.[section];
      if (Array.isArray(ids) && ids.length >= minQuestions && ids.length <= maxQuestions &&
          ids.every(id => idsBySection[section].has(id)) && new Set(ids).size === ids.length) {
        state.sets[section] = ids;
      }
    }
    state.mastered = stored.mastered === true && sections.every(section => state.sets[section]);
    for (const question of Object.values(questionsById)) {
      const practice = stored.practices?.[question.id];
      const choice = practice?.answers?.[question.id];
      if (practice?.version === practiceVersion([question]) && Number.isInteger(choice) &&
          choice >= 0 && choice < question.choices.length) {
        state.practices[question.id] = recordAnswer(question, choice, practice.submitted === true);
      }
    }
    return state;
  }

  function recordAnswer(question, choice, submitted) {
    return {version: practiceVersion([question]), answers: {[question.id]: choice}, submitted};
  }

  function readSection(hash) {
    const id = hash.slice(1);
    return sections.includes(id) || id === "review" ? id : null;
  }

  function resumeHref(state) {
    return state.last ? PATH + "#" + state.last : PATH;
  }

  return {drawQuiz, emptyProgress, ensureQuizzes, masteryResult, quizQuestions, readProgress, readSection, recordAnswer, restartQuiz, resumeHref};
}

import {practiceVersion} from "../../../lib/member/practice.mjs";
import {PATH, sections} from "./catalog.mjs";
import {questions} from "./course.mjs";

const allQuestions = Object.values(questions).flat();
export const emptyProgress = () => ({version: 1, saved: false, visited: [], last: null, practices: {}});

export function readProgress(raw) {
  const state = emptyProgress();
  if (!raw || raw.length > 50000) return state;
  let stored;
  try { stored = JSON.parse(raw); } catch { return state; }
  if (stored?.version !== 1) return state;

  state.saved = stored.saved === true;
  state.visited = sections.filter(section => Array.isArray(stored.visited) && stored.visited.includes(section));
  if (state.visited.includes(stored.last)) state.last = stored.last;
  for (const question of allQuestions) {
    const practice = stored.practices?.[question.id];
    const choice = practice?.answers?.[question.id];
    if (practice?.version === practiceVersion([question]) && Number.isInteger(choice) &&
        choice >= 0 && choice < question.choices.length) {
      state.practices[question.id] = recordAnswer(question, choice, practice.submitted === true);
    }
  }
  return state;
}

export function recordAnswer(question, choice, submitted) {
  return {version: practiceVersion([question]), answers: {[question.id]: choice}, submitted};
}

export function readSection(hash) {
  const id = hash.slice(1);
  return sections.includes(id) || id === "review" ? id : null;
}

export function resumeHref(state) {
  return state.last ? PATH + "#" + state.last : PATH;
}

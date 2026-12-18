import {createModuleProgress} from "../../../lib/learning/module-progress.mjs";
export {masteryPercent} from "../../../lib/learning/module-progress.mjs";
import {PATH, sections} from "./catalog.mjs";
import {questions} from "./course.mjs";

export const {
  drawQuiz, emptyProgress, ensureQuizzes, masteryResult, quizQuestions, readProgress,
  readSection, recordAnswer, restartQuiz, resumeHref,
} = createModuleProgress({PATH, sections, questions, maxQuestions: 6, onePerTopic: true});

import { snapshotPractice, restorePractice } from "../../../lib/member/practice.mjs";
import { validateMutation } from "../../../lib/member/validation.mjs";
import { canResumeLesson, resumePath, workspaceLists } from "../../../lib/member/presentation.mjs";
import { item, sections, levelNames, PATH } from "./catalog.mjs";

// The account adapter stores only the validated snapshot. Completion is derived from submitted answers.
export const STORAGE_KEY = "nas.learn.preview.respiratory.v1";
export const levels = Object.keys(levelNames);
export const MODULE_TRACK = "school";
export const blankTrack = () => ({progress: {visited: []}, practices: {}, activity: {}, notes: {}});
export const initial = () => ({version: 1, saved: false, level: MODULE_TRACK, latest: null,
  tracks: Object.fromEntries(levels.map(id => [id, blankTrack()]))});
const inRange = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
export function parseAnchor(hash) {
  const [level, section, extra] = hash.replace(/^#/, "").split("/");
  if (!levels.includes(level) || extra !== undefined) return null;
  if (section && !sections.includes(section) && section !== "review") return null;
  return {level, section: section || null};
}
export function anchor(level, section) {
  return "#" + level + (section ? "/" + section : "");
}

export function readProgress(raw, practice) {
  const model = initial();
  if (!raw || raw.length > 150000) return model;
  let source;
  try { source = JSON.parse(raw); } catch { return model; }
  if (!source || source.version !== 1) return model;
  model.saved = source.saved === true;
  if (levels.includes(source.level)) model.level = source.level;
  for (const level of levels) {
    const row = source.tracks?.[level];
    if (!row) continue;
    const track = model.tracks[level], seen = row.progress?.visited;
    if (Array.isArray(seen)) track.progress.visited = sections.filter(s => seen.includes(s));
    if (track.progress.visited.includes(row.progress?.lastSection)) track.progress.lastSection = row.progress.lastSection;
    const a = row.activity || {};
    if (["tree", "lungs"].includes(a.film)) track.activity.film = a.film;
    if (inRange(a.phase, 100)) track.activity.phase = a.phase;
    if (inRange(a.node, 4)) track.activity.node = a.node;
    if (["o2", "co2"].includes(a.gas)) track.activity.gas = a.gas;
    if (["balanced", "low", "high"].includes(a.unit)) track.activity.unit = a.unit;
    if ([0.5, 1, 2].includes(a.tau)) track.activity.tau = a.tau;
    if (inRange(a.tenths, 40) && a.tenths >= 5) track.activity.tenths = a.tenths;
    if ([250, 300, 375, 500, 600].includes(a.tidal)) track.activity.tidal = a.tidal;
    if (!practice) continue;
    for (const q of Object.values(practice[level]).flat()) {
      const stored = row.practices?.[q.id];
      if (!stored) continue;
      try {
        const restored = restorePractice([q], stored);
        // Only use the canonical source and the exact ordering presented by this module.
        if (restored?.attempt.length !== 1 || !q.choices.every((choice, i) => choice === restored.attempt[0].choices[i])) continue;
        track.practices[q.id] = snapshotPractice([q], [q], restored.answers, restored.submitted,
          inRange(restored.attemptNumber, 10000) ? restored.attemptNumber : 0, "");
      } catch { /* Discard just the malformed item. Other answers and location survive. */ }
    }
  }
  if (levels.includes(source.latest) && model.tracks[source.latest].progress.lastSection) model.latest = source.latest;
  return model;
}

export function mutate(state, action, data) {
  const valid = validateMutation({path: PATH, action, data}, item);
  if (action === "save") return {...state, saved: valid.saved};
  const level = state.level, old = state.tracks[level], updated = {...old};
  let latest = state.latest;
  if (action === "progress") {
    if (!valid.section) throw Error("Select a lesson");
    updated.progress = {lastSection: valid.section, visited: [...new Set([...old.progress.visited, valid.section])]};
    latest = level;
  } else if (action === "practice") {
    updated.practices = {...old.practices, [valid.id]: valid.state};
  } else throw Error("Unsupported progress action");
  return {...state, latest, tracks: {...state.tracks, [level]: updated}};
}

export function changeActivity(state, patch) {
  const id = state.level, track = state.tracks[id];
  return {...state, tracks: {...state.tracks, [id]: {...track, activity: {...track.activity, ...patch}}}};
}
export function changeAnswer(state, q, choice, submitted = false) {
  if (choice != null && !inRange(choice, q.choices.length - 1)) throw Error("Invalid choice");
  const last = state.tracks[state.level].practices[q.id];
  const attempt = (last?.attemptNumber || 0) + (last?.submitted && choice == null ? 1 : 0);
  const answers = choice == null ? {} : {[q.id]:choice};
  return mutate(state, "practice", {id: q.id, state: snapshotPractice([q], [q], answers, !!submitted && choice != null, attempt, "")});
}
export function summary(state, level = state.latest || state.level) {
  const track = state.tracks[level];
  const row = {...track, path: PATH, item, saved: state.saved};
  const lists = workspaceLists([row]);
  const resumed = lists.continued.find(canResumeLesson);
  const href = resumed ? resumePath(resumed).replace("#", "#" + level + "/") : PATH + anchor(level);
  return {saved: !!lists.saved.length, last: resumed?.progress.lastSection, visited: track.progress.visited.length, href, level};
}
export function checkState(track, questions) {
  const reviewed = questions.filter(q => track.practices[q.id]?.submitted);
  const correct = reviewed.filter(q => track.practices[q.id].answers[q.id] === q.answer);
  return {reviewed: reviewed.length, correct: correct.length, total: questions.length};
}

export function parseModuleAnchor(hash) {
  const section = hash.replace(/^#/, "");
  if (sections.includes(section) || section === "review") return section;
  return parseAnchor(hash)?.section ?? null;
}

export function readModuleProgress(raw, practice) {
  const state = readProgress(raw, practice);
  const track = state.tracks[MODULE_TRACK];
  const resumed = state.tracks[state.latest]?.progress.lastSection ?? track.progress.lastSection;
  // Earlier tracks share lesson IDs but have different practice questions.
  // Carry over visited lessons and resume position without mixing answer sets.
  const visited = sections.filter(section => levels.some(id => state.tracks[id].progress.visited.includes(section)));
  track.progress = resumed ? {visited, lastSection: resumed} : {visited};
  state.level = MODULE_TRACK;
  state.latest = resumed ? MODULE_TRACK : null;
  return state;
}

export function moduleProgressSummary(state) {
  const {saved, last, visited} = summary(state, MODULE_TRACK);
  return {saved, last, visited, href: last ? PATH + "#" + last : PATH};
}

// Opt in per module. Keys are stable URL and browser record identifiers.
// The insertion order is the order in both the overview and lesson switcher.
export const learningLevelLabel = "Learning level";
export const learningLevels = Object.freeze({
  school: {name: "Foundations", audience: "For middle and high school learners"},
  undergraduate: {name: "Undergraduate", audience: "For college students"},
  graduate: {name: "Graduate", audience: "For master’s and doctoral students"},
});

export const levelNames = Object.freeze(Object.fromEntries(
  Object.entries(learningLevels).map(([id, level]) => [id, level.name])
));

export const PATH = "/learn/withdrawal-reflex";
export const STORAGE_KEY = "nas.learn.withdrawal-reflex.v1";
export const sections = ["detection", "conduction", "withdrawal", "perception"];
const panImage = width => PATH + "/cover/hot-pan-v1-" + width + ".webp";
export const libraryCover = {
  src: panImage(1080),
  width: 1080,
  height: 810,
  thumbnail: panImage(256),
  srcSet: [160, 256, 384, 512, 768, 1080, 1440, 1920, 2880].map(width => panImage(width) + " " + width + "w").join(", ")
};
export const entry = {
  href: PATH,
  title: "The Withdrawal Reflex",
  subject: "Neuroscience",
  type: "Module",
  description: "Follow the signal from a fingertip to the spinal cord and discover how your hand pulls away before you decide to move.",
  detail: "4 lessons",
  updatedAt: "2026-12-18",
  cover: {
    src: PATH + "/media/1.7.jpg",
    width: 1920,
    height: 1080
  },
  topics: ["Reflex arc", "Nociception", "Pain", "Hot pan", "Myelin", "Spinal cord", "Sensory neuron", "Motor neuron", "Synapse", "Action potential", "Median nerve", "Interneurons"],
  recommendationTags: ["nervous-system", "neuroscience", "sensory-physiology", "cell-biology", "spinal-cord", "receptor-signaling", "pain", "motor-control", "muscle-contraction"]
};
export const glossaryPath = "/institute/medical-terminology/glossary";
export function destination(t) {
  if (t.entry) return t.entry;
  const base = t.section === "Medical Terminology" ? glossaryPath : t.url;
  return base + "?q=" + encodeURIComponent(t.term);
}
export function readProgress(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {}
  const validIndex = n => Number.isInteger(n) && n >= 0 && n < sections.length;
  const state = {
    visited: [...new Set(Array.isArray(data?.visited) ? data.visited.filter(validIndex) : [])],
    saved: data?.saved === true,
    attempts: {}
  };
  if (validIndex(data?.last)) state.last = data.last;
  const option = v => [0, 1, 2].includes(v);
  sections.forEach((_, i) => {
    const a = data?.attempts?.[i];
    if (!Array.isArray(a?.ids) || a.ids.length !== 6 || !a.ids.every(id => Number.isInteger(id) && Math.floor(id / 18) === i) || new Set(a.ids.map(id => Math.floor(id / 3))).size !== 6) return;
    if (!Array.isArray(a.orders) || a.orders.length !== 6 || !a.orders.every(row => Array.isArray(row) && row.length === 3 && row.every(option) && new Set(row).size === 3)) return;
    if (!Array.isArray(a.answers) || a.answers.length > 6 || !a.answers.every(option)) return;
    const pos = a.pos ?? 0;
    if (!Number.isInteger(pos) || pos < 0 || pos > a.answers.length || a.answers.length - pos > 1) return;
    state.attempts[i] = {
      ids: a.ids,
      orders: a.orders,
      answers: a.answers,
      pos
    };
  });
  return state;
}
export const resumeHref = state => sections[state?.last] ? PATH + "#" + sections[state.last] : PATH;

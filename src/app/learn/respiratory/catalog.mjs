import {levelNames} from "../../../lib/learningLevels.mjs";

export {levelNames};
export const PATH = "/learn/respiratory";
export const TITLE = "Where Your Next Breath Goes";
export const sections = ["airways", "ventilation", "exchange", "case"];
export const sectionTitles = ["Airways", "Ventilation", "Gas exchange", "Applied case"];
export const lessonNumber = index => String(index + 1).padStart(2, "0");
export const lessonPosition = index => `Lesson ${index + 1} of ${sections.length}`;
export const lessonProgress = visited => `${visited} of ${sections.length} lessons visited`;
export const item = {path: PATH, type: "module", title: TITLE, sections};
const names = Object.values(levelNames);
const levelList = new Intl.ListFormat("en", {type: "disjunction"}).format(names);
export const cardDescription = "Explore respiratory physiology from the airways to gas exchange.";
export const entry = {
  title: TITLE, href: PATH, subject: "Pulmonary Conditions", type: "Module",
  description: `${cardDescription} Choose ${levelList}.`,
  topics: ["Respiratory system", "Lungs", "Breathing", "Airways", "Bronchial tree", "Bronchi", "Alveoli", "Diaphragm",
    "Ventilation", "Gas exchange", "Oxygen", "Anatomy", "Physiology", "Pressure", "Asthma", "COPD",
    ...names],
  detail: `${sections.length} lessons per level · ${names.length} levels`,
  updatedAt: "2026-12-12T00:00:00Z",
  cover: { src: "/learn/respiratory/lungs-cover.webp", width: 960, height: 960 },
};

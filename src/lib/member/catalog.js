import 'server-only';
import {pharmacyModules} from '@/data/pharmacyModules';
import {pharmacyLessons} from '@/data/pharmacyLearning';
import {cardDescription as respiratoryCardDescription, entry as respiratoryEntry} from '@/app/learn/respiratory/catalog.mjs';
import {learningCard} from './learning-cards.mjs';
import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
const existingGuidesWithoutArt = new Set(['naplex-preparation-and-study-planning', 'drug-formulations-and-routes']);
const studyGuides = pharmacyLessons.map(lesson => {
 const card = learningCard(lesson, {allowMissingCover:existingGuidesWithoutArt.has(lesson.slug)});
 return {path:`/learn/pharmacy/${lesson.slug}`, title:card.title, type:'module',
  sections:lesson.sections.map(section => section.id), card};
});
export const memberLearningRecommendations = [
 { ...learningCard({ ...respiratoryEntry, description:respiratoryCardDescription }), href:respiratoryEntry.href },
 ...studyGuides.slice(0, 2).map(({path, card}) => ({...card, href:path})),
];
const entries = [
 ...pharmacyModules.map(m=>({path:`/learn/pharmacy/modules/${m.slug}`,title:m.title,type:'module',sections:m.submodules.map(s=>s.slug)})),
 ...studyGuides,
 ...researchItems.map(m=>({path:`/research/${m.slug}`,title:m.title,type:/paper|study|report/i.test(m.type)?'paper':'article',sections:[]})),
 ...researchProjects.map(m=>({path:`/research/projects/${m.slug}`,title:m.title,type:'paper',sections:[]})),
 {path:'/learn/pharmacy/atlas',title:'Human Atlas',type:'tool',sections:[]},
 {path:'/learn/pharmacy/drugs',title:'Drug Library',type:'tool',sections:[]},
 {path:'/learn/pharmacy/review',title:'Pharmacy practice',type:'practice',sections:[]},
];
export const memberCatalog = new Map(entries.filter(e=>e.title && !e.path.endsWith('/undefined')).map(e=>[e.path,e]));

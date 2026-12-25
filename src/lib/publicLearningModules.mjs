import {cardDescription, entry as respiratoryEntry} from '../app/learn/respiratory/catalog.mjs';
import {entry as albuterolEntry} from '../app/learn/albuterol/catalog.mjs';
import {entry as salivaEntry} from '../app/learn/saliva/catalog.mjs';
import {entry as saturnEntry} from '../app/learn/saturn-rings/catalog.mjs';
import {entry as reflexEntry, libraryCover as reflexCover} from '../app/learn/withdrawal-reflex/catalog.mjs';
import {entry as pgxEntry} from '../app/learn/pharmacogenomics/catalog.mjs';
import {film as pgxFilm} from '../app/learn/pharmacogenomics/film.mjs';
import {entry as heartEntry} from '../app/learn/heart/catalog.mjs';
import {entry as insulinEntry} from '../app/learn/insulin/catalog.mjs';
import {entry as milliequivalentsEntry} from '../app/learn/milliequivalents/catalog.mjs';
import {entry as pharmacyPracticeEntry} from '../app/learn/pharmacy-practice/catalog.mjs';
import {entry as lipidEntry} from '../app/learn/lipoproteins/catalog.mjs';
import {publicRecord, safeSearchHref} from './site-search/engine.mjs';
import {shuffleResearch} from '../components/sections/shuffle-research.mjs';

const isPublicModule = entry => entry.type === 'Module' && publicRecord(entry) && safeSearchHref(entry.href);

// Add modules here when they are ready for the public Learning Library.
export const publicLearningModules = [
  {...respiratoryEntry, subject: 'Respiratory', description: cardDescription},
  albuterolEntry,
  salivaEntry,
  saturnEntry,
  lipidEntry,
  insulinEntry,
  {...reflexEntry, cover: reflexCover},
  milliequivalentsEntry,
  pharmacyPracticeEntry,
  ...(pgxFilm ? [pgxEntry] : []),
  heartEntry,
].filter(isPublicModule);

export function shuffledLearningModules() {
  return shuffleResearch(publicLearningModules.map(module => ({...module, slug: module.href})));
}

export function relatedLearningModules(current, entries = publicLearningModules) {
  const tags = new Set(current.recommendationTags ?? []);
  return entries.filter(entry => entry.href !== current.href && isPublicModule(entry))
    .map(entry => ({
      entry,
      shared: [...new Set(entry.recommendationTags ?? [])].filter(tag => tags.has(tag)).length,
    }))
    .filter(result => result.shared > 0)
    .sort((a, b) => b.shared - a.shared || a.entry.title.localeCompare(b.entry.title))
    .slice(0, 3)
    .map(({entry: {title, href, description, subject, detail, cover}}) => ({title, href, description, subject, detail, cover}));
}

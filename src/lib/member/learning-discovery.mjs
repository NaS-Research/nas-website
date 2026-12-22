import { normalizeSearch, publicRecord, safeSearchHref, searchPublicIndex } from '../site-search/engine.mjs';

export const LEARNING_SUBJECTS = ['Anatomy & physiology', 'Pharmacy', 'Study tools'];
const featuredPaths = ['/institute/library', '/institute/3d-studio'];

function subjectFor(href) {
  if (href.startsWith('/institute/pharmacy') || href.startsWith('/institute/drug-library')) return LEARNING_SUBJECTS[1];
  if (href.startsWith('/institute/3d-studio') || href === '/institute/watch' || href === '/institute/respiratory') return LEARNING_SUBJECTS[0];
  return LEARNING_SUBJECTS[2];
}

export function learnerTopicIndex(publicIndex) {
  return publicIndex
    .filter(record => publicRecord(record) && safeSearchHref(record.href) && /^\/institute(?:$|[\/#])/.test(record.href))
    .map(record => {
      const category = subjectFor(record.href);
      return {...record, category, categoryText:normalizeSearch(category),
        searchText:`${record.searchText} ${normalizeSearch(category)}`};
    });
}

export function discoverLearning(index, query, subject, resumePath) {
  const eligible = subject ? index.filter(record => record.category === subject) : index;
  if (query.trim()) return searchPublicIndex(eligible, query, 8);
  if (subject) return eligible.slice(0, 8);
  return featuredPaths.flatMap(path => {
    const topic = path !== resumePath && eligible.find(record => record.href === path);
    return topic ? [topic] : [];
  }).sort((a, b) => a.title.localeCompare(b.title));
}

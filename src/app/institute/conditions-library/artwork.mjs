import {conditions} from './catalog.mjs';

const base = '/conditions-library/';
export const heartStudy = '/conditions-library/art-v1/hero.webp';
const covers = new Map([
  ['hypoglycemia','glucose-v1/glucose'],
  ['hypocalcemia','calcium-v1/plasma'],
  ['heart-failure', 'art-v3/heart'],
  ['viral-infections', 'art-v2/virus'],
  ['vestibular-neuritis', 'art-v2/ear'],
  ['autoimmune-thyroid-disease', 'art-v3/thyroid'],
  ['benign-paroxysmal-positional-vertigo', 'art-v3/canals'],
]);

// Browse the catalog in rotation. This order has no clinical meaning.
export function moreConditions(slug) {
  const start = conditions.findIndex(item => item.slug === slug) + 1;
  const seen = new Set();
  const cards = [];
  for (const item of [...conditions.slice(start), ...conditions.slice(0, start)]) {
    if (item.slug === slug || !covers.has(item.slug) || seen.has(item.category)) continue;
    seen.add(item.category);
    cards.push({...item, cover:conditionCover(item.slug)});
    if (cards.length === 3) break;
  }
  return cards;
}

export function conditionCover(slug) {
  return covers.has(slug) ? base + covers.get(slug) + '.webp' : null;
}

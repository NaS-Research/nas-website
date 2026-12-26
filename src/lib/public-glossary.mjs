import vocabulary from '../app/learn/withdrawal-reflex/entries.json' with {type:'json'};
import {released,validId} from './clinical-relations/publication.mjs';

// The member Heart vocabulary and the owner dictionary are separate collections.
export const publishedGlossary = vocabulary.filter(item =>
  item.section === 'Medical Terminology' && validId(item.id) && released(item) &&
  item.term?.trim() && item.definition?.trim() && item.verified !== false &&
  item.approved !== false && !item.needsReview
).sort((a,b)=>a.term.localeCompare(b.term,'en'));

import {cardDescription, entry as respiratoryEntry} from '../app/learn/respiratory/catalog.mjs';
import {publicRecord, safeSearchHref} from './site-search/engine.mjs';

// Add modules here when they are ready for the public Learning Library.
export const publicLearningModules = [
  {...respiratoryEntry, subject: 'Respiratory', description: cardDescription},
].filter(entry => entry.type === 'Module' && publicRecord(entry) && safeSearchHref(entry.href));

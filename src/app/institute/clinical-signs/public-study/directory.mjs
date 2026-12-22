import {tremor} from './tremor.mjs';
import {clinicalCase} from './case.mjs';
import {trousseau} from './trousseau.mjs';
import {edemaCase} from './peripheral-edema.mjs';
import {hivesCase} from './hives.mjs';

export const directoryPath = '/institute/clinical-signs';
export const directorySearchKey = 'nas-clinical-signs-search-v1';
export const maxQueryLength = 120;

// Keep the newest publication first, independent of revisions to an existing sign.
const records = [tremor, trousseau, edemaCase, hivesCase, clinicalCase];

export function getClinicalExample(id) {
  return records.find(record => record.id === id);
}

// Keep the registered list and the release policy separate. Route lookup,
// metadata, filter options and search all use the same active records.
import {released} from '../../../../lib/clinical-relations/publication.mjs';
records.splice(0, records.length, ...records.filter(released));

export const filterGroups = [
  {key: 'area', label: 'Body area', all: 'All body areas', options: [...new Set(records.map(record => record.region))].sort()},
  {key: 'type', label: 'Type', all: 'All types', options: [...new Set(records.map(record => record.type))].sort()},
];

export function clinicalFilters(requested = {}) {
  return Object.fromEntries(filterGroups.map(({key, options}) => [
    key, options.includes(requested[key]) ? requested[key] : '',
  ]));
}

function normalize(value) {
  return value.toLocaleLowerCase('en').normalize('NFKD').replace(/\p{Mark}/gu, '');
}

export function findClinicalExamples(query, {area, type}, sort = 'newest') {
  const words = normalize(query.trim()).split(/\s+/);
  const matches = records.filter(record => {
    if ((area && area !== record.region) || (type && type !== record.type)) return false;
    const searchText = normalize([
      record.title, record.region, record.type, record.system, record.definition, record.summary, ...record.aliases,
    ].join(' '));
    return words.every(word => searchText.includes(word));
  });
  if (sort === 'oldest') return matches.reverse();
  if (sort === 'title' || sort === 'title-desc') {
    const direction = sort === 'title' ? 1 : -1;
    matches.sort((a, b) => direction * a.title.localeCompare(b.title, 'en'));
  }
  return matches;
}

export function directoryHref({area, type}, caseId) {
  const params = new URLSearchParams();
  if (area) params.set('area', area);
  if (type) params.set('type', type);
  if (caseId) params.set('case', caseId);
  return params.size ? directoryPath + '?' + params : directoryPath;
}

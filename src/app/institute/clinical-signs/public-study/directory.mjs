import {clinicalCase} from './case.mjs';
import {hivesCase} from './hives.mjs';

export const directoryPath = '/institute/clinical-signs';
export const directorySearchKey = 'nas-clinical-signs-search-v1';
export const maxQueryLength = 120;

const records = [hivesCase, clinicalCase];

export function getClinicalExample(id) {
  return records.find(record => record.id === id);
}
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

export function findClinicalExamples(query, {area, type}) {
  const words = normalize(query.trim()).split(/\s+/);
  return records.filter(record => {
    if ((area && area !== record.region) || (type && type !== record.type)) return false;
    const searchText = normalize([
      record.title, record.region, record.type, record.system, record.definition, ...record.aliases,
    ].join(' '));
    return words.every(word => searchText.includes(word));
  });
}

export function directoryHref({area, type}, caseId) {
  const params = new URLSearchParams();
  if (area) params.set('area', area);
  if (type) params.set('type', type);
  if (caseId) params.set('case', caseId);
  return params.size ? directoryPath + '?' + params : directoryPath;
}

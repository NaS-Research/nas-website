import {randomInt} from 'node:crypto';

// Called only after the owner session and payload have been validated. Sample the
// original collection before any sorting, search, saved or pronunciation filters.
export function terminologyVisit(terms, params = {}, draw = randomInt) {
  const read = value => typeof value === 'string' ? value.trim() : '';
  const requested = read(params.term).toLowerCase();
  const direct = requested && terms.find(item => item.id === requested || item.term.toLowerCase() === requested);
  if (direct) return {selected: direct.id, query: '', key: 'term:' + direct.id};

  const query = read(params.q) || read(params.search) || read(params.query);
  if (query) return {selected: null, query, key: 'search:' + query};
  return {selected: terms.length ? terms[draw(terms.length)].id : null, query: '', key: 'visit'};
}

const exactAliases = new Map([
  ['aδ fiber','a-delta-fiber'],
  ['aδ-fiber','a-delta-fiber'],
  ['aδ fibre','a-delta-fiber'],
  ['a delta fiber','a-delta-fiber'],
  ['c-fiber','c-fiber'],
  ['c fibre','c-fiber'],
  ['grey matter','gray-matter']
]);
const normalizeExact = value => value.normalize('NFKC').trim().toLowerCase();

export function glossaryMatches(terms, query) {
  const needle = normalizeExact(query);
  const exact = terms.find(term => normalizeExact(term.term)===needle) ??
    terms.find(term => term.id===exactAliases.get(needle));
  return exact ? [exact] : terms.filter(term => (term.term+' '+term.definition).toLowerCase().includes(query.toLowerCase()));
}

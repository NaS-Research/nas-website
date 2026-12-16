export function createTerminologyIndex(terms, learningPairs) {
  const systems = [...new Set(terms.map(({system}) => system))].sort();
  const defaultTerms = [...terms].sort((a, b) => a.term.localeCompare(b.term));
  const normalize = (value) => value.normalize('NFKD').replace(/\p{Mark}/gu, '')
    .toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, ' ').trim();

  function findMedicalTerms(query, system = '', part = '') {
    const normalized = normalize(query);
    const tokens = normalized.split(' ').filter(Boolean);
    const search = (row) => normalize([row.term, row.system, row.definition, ...row.aliases,
      ...row.parts.filter(([, role]) => role !== 'Linking vowel').flat()].join(' '));
    const rank = (row) => !normalized ? 0 : normalize(row.term) === normalized ? 3
      : row.aliases.some((alias) => normalize(alias) === normalized) ? 2
      : normalize(row.term).startsWith(normalized) ? 1 : 0;
    return defaultTerms.filter((row) => (!system || row.system === system) && (!part || row.parts.some(([token]) => token===part)) &&
      tokens.every((token) => search(row).includes(token)))
      .sort((a, b) => rank(b) - rank(a) || a.term.localeCompare(b.term));
  }

  const partsByName = new Map();
  for (const row of terms) {
    for (const [part,role,meaning] of row.parts) {
      if (role==='Linking vowel') continue;
      const entry=partsByName.get(part) ?? {part,role,meaning,ids:new Set()};
      entry.ids.add(row.id);
      partsByName.set(part,entry);
    }
  }
  const wordPartIndex=[...partsByName.values()].map(({ids,...row})=>({...row,count:ids.size}))
    .sort((a,b)=>b.count-a.count || a.part.localeCompare(b.part));

  function relatedTerms(id) {
    const current=terms.find(term=>term.id===id);
    if (!current) return [];
    const partNames=new Set(current.parts.filter(([,role])=>role!=='Linking vowel').map(([part])=>part));
    return defaultTerms.filter(row=>row.id!==id).map(row=>({row,
      weight:(row.id===learningPairs[id]?10:0)+row.parts.filter(([part])=>partNames.has(part)).length}))
      .filter(({weight})=>weight>0).sort((a,b)=>b.weight-a.weight).slice(0,3).map(({row})=>row);
  }

  const knownTermIds=new Set(terms.map(({id})=>id));
  function validSavedTerms(value) {
    return Array.isArray(value) ? [...new Set(value.filter(id=>knownTermIds.has(id)))] : [];
  }
  return {systems, findMedicalTerms, relatedTerms, validSavedTerms, wordPartIndex};
}

export function createTerminologyIndex(terms, learningPairs) {
  const systems = [...new Set(terms.map(({system}) => system))].sort();
  const defaultTerms = [...terms].sort((a, b) => a.term.localeCompare(b.term));
  const normalize = (value) => value.normalize('NFKD').replace(/\p{Mark}/gu, '')
    .toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, ' ').trim();

  const searchable = defaultTerms.map(row => {
    const name = normalize(row.term);
    const aliases = row.aliases.map(normalize);
    const parts = row.parts.filter(([, role]) => role !== 'Linking vowel')
      .map(([part, , meaning]) => [normalize(part), normalize(meaning)]);
    const origins = (row.origin?.roots ?? []).flatMap(({latin, meaning}) => [normalize(latin), normalize(meaning)]);
    const definition = normalize(row.definition);
    return {row, name, aliases, parts, origins, definition, combined: [
      name, normalize(row.system), definition, ...aliases, ...parts.flat(), ...origins,
      normalize(row.origin?.literal ?? ''),
    ].join(' ')};
  });

  function findMedicalTerms(query, system = '', part = '') {
    const normalized = normalize(query);
    const tokens = normalized.split(' ').filter(Boolean);
    const startsOnWord = text => text.startsWith(normalized) || text.includes(' ' + normalized);
    const rank = ({name, aliases, parts, origins, definition}) => {
      if (!normalized) return 0;
      if (name === normalized) return 7;
      if (aliases.includes(normalized)) return 6;
      if (name.startsWith(normalized)) return 5;
      if (startsOnWord(name) || parts.some(([piece]) => piece === normalized)) return 4;
      if (aliases.some(startsOnWord) || parts.some(([piece])=>piece.startsWith(normalized))) return 3;
      if (definition.includes(normalized)) return 2;
      if (origins.includes(normalized)) return 1;
      return 0;
    };
    return searchable.filter(({row,combined}) => (!system || row.system === system) &&
      (!part || row.parts.some(([token]) => token===part)) && tokens.every(token=>combined.includes(token)))
      .map(entry=>({row:entry.row,score:rank(entry)}))
      .sort((a,b)=>b.score-a.score || a.row.term.localeCompare(b.row.term))
      .map(({row})=>row);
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

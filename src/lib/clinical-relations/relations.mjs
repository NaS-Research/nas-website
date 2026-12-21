import {keyOf, publicPath, released, validId} from './publication.mjs';

const types = new Set(['module','sign','condition','symptom','term']);
export function canonicalId(text) {
  return String(text ?? '').normalize('NFKD').replace(/\p{Mark}/gu,'')
    .toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

function state(record) {
  if (!record) return 'Missing';
  if (record.visualApproval==='pending' || record.visualApproval==='rejected') return 'Visual review';
  if (record.placeholder || record.status === 'placeholder') return 'Placeholder';
  if (record.draft || [record.status,record.publicationStatus].includes('draft')) return 'Draft';
  if (!released(record)) return 'Unpublished';
  return record.kind === 'term' ? 'Owner only' : 'Published';
}

// Do not use search keywords for identity. A symptom can be a search keyword
// for several diseases. An identity alias must denote the same entity.
export function relations({records, edges, dictionary = null}) {
  const targets = new Map(), aliases = new Map(), adjacent = new Map(), gaps = new Map();
  function add(record) {
    if (!types.has(record.kind) || !validId(record.id) || !record.name?.trim()) throw Error('Invalid clinical identity');
    const key = keyOf(record.kind,record.id);
    if (targets.has(key)) throw Error('Duplicate clinical identity: '+key);
    targets.set(key,record);
    for (const term of [record.id,record.name,...(record.identityAliases ?? [])]) {
      if (!term || typeof term !== 'string') continue;
      const alias = keyOf(record.kind,canonicalId(term));
      aliases.set(alias,aliases.has(alias) && aliases.get(alias) !== key ? null : key);
    }
  }
  for (const record of records) add(record);
  for (const term of dictionary ?? []) {
    if (!term.term || !term.id) continue;
    const id = canonicalId(term.id);
    if (validId(id)) add({kind:'term',id,name:term.term,identityAliases:Array.isArray(term.aliases)?term.aliases:[]});
  }
  function match(kind,id) {
    const key = keyOf(kind,canonicalId(id));
    if (targets.has(key)) return key;
    return aliases.has(key) ? aliases.get(key) : key;
  }
  function link(from,to) {
    if (!adjacent.has(from)) adjacent.set(from,new Set());
    adjacent.get(from).add(to);
  }
  function card(key) {
    const record = targets.get(key);
    if (state(record) !== 'Published') return null;
    const {kind,id,name} = record;
    const href = publicPath(kind,id);
    return href ? {kind,id,name,href} : null;
  }
  for (const edge of edges) {
    const {from,kind,name,id,evidence} = edge;
    if (!types.has(kind) || !validId(id) || !name?.trim() || !evidence?.trim()) throw Error('Invalid clinical reference');
    if (!card(from)) continue;
    const resolved = match(kind,id), key = resolved ?? keyOf(kind,id);
    if (from === key) continue;
    const target = resolved && targets.get(resolved);
    const status = !resolved ? 'Ambiguous' : kind === 'term' && !dictionary ? 'Check dictionary' : state(target);
    if (status === 'Published') {
      link(from,key);
      link(key,from);
    } else if (status !== 'Owner only') {
      if (!gaps.has(key)) gaps.set(key,{key,kind,name:target?.name ?? name,status,uses:new Map()});
      gaps.get(key).uses.set(from,card(from));
    }
  }
  return {
    // Callers never receive the raw registry, unavailable names or tentative URLs.
    related(from,{member = false} = {}) {
      if (targets.get(from)?.kind === 'module' && !member) return [];
      return Array.from(adjacent.get(from) ?? [],card)
        .filter(item=>item && (member || item.kind !== 'module'));
    },
    href(from,kind,id) {
      const key = match(kind,id);
      return kind !== 'module' && adjacent.get(from)?.has(key) ? card(key)?.href ?? null : null;
    },
    queue() {
      return [...gaps.values()].map(({uses,...item})=>({...item,uses:[...uses.values()]}))
        .sort((a,b)=>b.uses.length-a.uses.length || a.name.localeCompare(b.name,'en'));
    },
  };
}

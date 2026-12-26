import {HAND_FOREARM_ID,HAND_FOREARM_SEARCH} from './hand-forearm-views.mjs';

export const MODEL_COLLECTIONS = Object.freeze({
 organisms:'Organisms',
 'cells-tissues':'Cells & Tissues',
 'cellular-biology':'Cellular Biology',
 medications:'Medicines & Devices',
 molecules:'Molecules & Complexes',
 astronomy:'Earth & Space',
 viruses:'Viruses',
 'lab-tools':'Lab & Research Tools',
});

export const SORTED_MODEL_COLLECTIONS = Object.freeze(Object.entries(MODEL_COLLECTIONS)
 .sort(([,left],[,right])=>left.localeCompare(right,'en')).map(entry=>Object.freeze(entry)));

export const BIOLOGICAL_GROUPS = Object.freeze({
 human:'Humans',
 animal:'Other animals',
 plant:'Plants',
 bacterium:'Bacteria',
 virus:'Viruses',
 fungus:'Fungi',
 archaeon:'Archaea',
 protist:'Protists',
});

export const MODEL_SCALES = Object.freeze({
 macroscopic:'Macroscopic',
 microscopic:'Microscopic',
 molecular:'Molecular',
 galactic:'Galactic',
 stellar:'Stellar',
 planetary:'Planetary',
 'whole-organism':'Whole organism',
 atomic:'Atomic',
 subatomic:'Subatomic',
});

const legacyMicroscopic = new Set([
 'alveolar-acinus', 'eosinophil', 'lymphocyte', 'normal-rbc', 'platelet-activated', 'platelet-resting',
]);

// Keep existing registry entries usable as the public library grows.
const legacyCollections = {anatomy:'organisms', 'comparative-anatomy':'organisms'};

const knownOrganisms = {
 'Scyliorhinus canicula': {scientificName:'Scyliorhinus canicula', commonName:'Small-spotted catshark'},
 'Homo sapiens': {scientificName:'Homo sapiens', commonName:'Human'},
 'Pachydiplax longipennis': {scientificName:'Pachydiplax longipennis', commonName:'Blue Dasher Dragonfly'},
 Octopoda: {scientificName:'Octopoda', commonName:'Octopus', rank:'order'},
};

export function studioModelTaxonomy(model) {
 const microscopic = legacyMicroscopic.has(model.id);
 const tags = model.taxonomy ?? {
  collection:microscopic ? 'cells-tissues' : 'anatomy',
  biologicalGroups:['human'],
  systems:model.studioInfo?.system ? [model.studioInfo.system.replace(/ system$/i, '')] : [],
  scale:microscopic ? 'microscopic' : 'macroscopic',
 };
 let collection = legacyCollections[tags.collection] ?? tags.collection;
 if (collection === 'cells-tissues' && tags.scale === 'molecular') collection = 'molecules';
 const taxon = tags.taxon ?? (tags.biologicalGroups.includes('human') && collection !== 'medications' ? 'Homo sapiens' : undefined);
 return {...tags, collection, taxon};
}

export function studioOrganisms(models) {
 const organisms = new Map();
 for (const model of models) {
  const {taxon} = studioModelTaxonomy(model);
  if (taxon && !organisms.has(taxon)) {
   const names = knownOrganisms[taxon] ?? {scientificName:taxon};
   organisms.set(taxon, {id:taxon, ...names});
  }
 }
 return [...organisms.values()].sort((a,b)=>
  Number(b.id === 'Homo sapiens') - Number(a.id === 'Homo sapiens') ||
  (a.commonName ?? a.scientificName).localeCompare(b.commonName ?? b.scientificName,'en') ||
  a.id.localeCompare(b.id,'en'));
}

export function studioLibraryLabel(model) {
 const {collection,taxon} = studioModelTaxonomy(model);
 return collection === 'organisms' && taxon === 'Homo sapiens'
  ? model.label.replace(/^Human (.)/, (_, first)=>first.toUpperCase())
  : model.label;
}

const organGroups = {
 brain:{label:'Brain',thumbnail:'brain'},
 heart:{label:'Heart',thumbnail:'heart'},
 lungs:{label:'Lungs',thumbnail:'lungs'},
 tongue:{label:'Tongue',thumbnail:'whole-tongue'},
 wrist:{label:'Wrist',thumbnail:'human-wrist-cutaway'},
};

const organGroupByModel = new Map([
 ['brain','brain'],
 ['heart','heart'],
 ['internal-heart-cutaway','heart'],
 ['lungs','lungs'],
 ['bronchial-tree','lungs'],
 ['whole-tongue','tongue'],
 ['human-wrist-cutaway','wrist'],
]);

export function studioOrganModelRows(models) {
 const rows = new Map();
 for (const model of models) {
  const group = organGroups[model.taxonomy?.organGroup ?? organGroupByModel.get(model.id)];
  const key = group ? 'organ:'+group.label : 'model:'+model.id;
  if (!rows.has(key)) rows.set(key, {
   key, label:group?.label ?? studioLibraryLabel(model), thumbnail:group?.thumbnail ?? model.id, models:[],
  });
  rows.get(key).models.push(model);
 }
 return [...rows.values()].sort((a,b)=>a.label.localeCompare(b.label,'en')).map(row=>({
  ...row,
  models:row.models.sort((a,b)=>studioLibraryLabel(a).localeCompare(studioLibraryLabel(b),'en')),
 }));
}

export function filterStudioModels(models, {collection, biologicalGroup, organism, system, scale, query = ''} = {}) {
 const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return models.filter(model => {
  const tags = studioModelTaxonomy(model);
  const searchText = [
   model.label, ...(model.id===HAND_FOREARM_ID?HAND_FOREARM_SEARCH:[]), model.studioInfo?.system, model.studioInfo?.subtitle, tags.subcollection, tags.taxon, knownOrganisms[tags.taxon]?.commonName,
   organGroups[model.taxonomy?.organGroup ?? organGroupByModel.get(model.id)]?.label,
   MODEL_COLLECTIONS[tags.collection], MODEL_SCALES[tags.scale],
   ...tags.biologicalGroups.map(group => BIOLOGICAL_GROUPS[group]), ...tags.systems,
  ].join(' ').toLowerCase();

  return (!collection || tags.collection === (legacyCollections[collection] ?? collection)) &&
   (!biologicalGroup || tags.biologicalGroups.includes(biologicalGroup)) &&
   (!organism || tags.taxon === organism) &&
   (!system || tags.systems.includes(system)) &&
   (!scale || tags.scale === scale) &&
   terms.every(term => searchText.includes(term));
 });
}

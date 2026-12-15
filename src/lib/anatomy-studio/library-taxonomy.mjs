export const MODEL_COLLECTIONS = Object.freeze({
 anatomy:'Anatomy',
 'cells-tissues':'Cells & Tissues',
 'comparative-anatomy':'Comparative Anatomy',
 medications:'Medications & Devices',
 molecules:'Molecules',
 astronomy:'Astronomy',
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
 stellar:'Stellar',
});

const legacyMicroscopic = new Set([
 'alveolar-acinus', 'eosinophil', 'lymphocyte', 'normal-rbc', 'platelet-activated', 'platelet-resting',
]);

// The original Studio catalog is human anatomy. Add explicit taxonomy to new models.
export function studioModelTaxonomy(model) {
 if (model.taxonomy) return model.taxonomy;
 const microscopic = legacyMicroscopic.has(model.id);
 return {
  collection:microscopic ? 'cells-tissues' : 'anatomy',
  biologicalGroups:['human'],
  systems:model.studioInfo?.system ? [model.studioInfo.system.replace(/ system$/i, '')] : [],
  scale:microscopic ? 'microscopic' : 'macroscopic',
 };
}

export function filterStudioModels(models, {collection, biologicalGroup, system, scale, query = ''} = {}) {
 const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return models.filter(model => {
  const tags = studioModelTaxonomy(model);
  const searchText = [
   model.label, model.studioInfo?.system, model.studioInfo?.subtitle, tags.subcollection, tags.taxon,
   MODEL_COLLECTIONS[tags.collection], MODEL_SCALES[tags.scale],
   ...tags.biologicalGroups.map(group => BIOLOGICAL_GROUPS[group]), ...tags.systems,
  ].join(' ').toLowerCase();

  return (!collection || tags.collection === collection) &&
   (!biologicalGroup || tags.biologicalGroups.includes(biologicalGroup)) &&
   (!system || tags.systems.includes(system)) &&
   (!scale || tags.scale === scale) &&
   terms.every(term => searchText.includes(term));
 });
}

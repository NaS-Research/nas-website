import {studioModelTaxonomy} from './library-taxonomy.mjs';
import {getChicagoDayOrdinal} from './model-of-the-day.mjs';
import {STUDIO_DISCOVERY_PREVIEWS, STUDIO_LIBRARY_THUMBNAILS} from './studio-library-thumbnails.mjs';

// Use the registered subcollection so new models inherit their shelf and search terms.
const moleculeShelves = [
 ['atoms', 'Atoms', ['Atoms']],
 ['ions', 'Ions', ['Ions']],
 ['cell-membranes', 'Cell Membranes', ['Cell membranes']],
 ['cell-signaling', 'Cell Signaling', ['Cell signaling']],
 ['enzymes', 'Enzymes', ['Enzymes']],
 ['hormones', 'Hormones', ['Hormones']],
 ['lipid-transport', 'Lipid Transport', ['Lipid transport']],
 ['transport-proteins', 'Transport Proteins', ['Transport proteins']],
];

export function studioMoleculeShelves(models, now) {
 return collectionShelves(models, now, 'molecules', moleculeShelves);
}

// Only visible models contribute to a shelf's count, order and Chicago-day cover.
export function collectionShelves(models, now, collection, shelves) {
 const ordinal = getChicagoDayOrdinal(now);
 const byType = new Map();
 for (const model of models) {
  const tags = studioModelTaxonomy(model);
  if (tags.collection !== collection) continue;
  if (!byType.has(tags.subcollection)) byType.set(tags.subcollection, []);
  byType.get(tags.subcollection).push(model);
 }
 return shelves.flatMap(([id,label,types,order=[]])=>{
  const rank = new Map(order.map((modelId,index)=>[modelId,index]));
  const entries = types.flatMap(type=>byType.get(type)??[])
   .sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity) ||
    a.label.localeCompare(b.label,'en') || a.id.localeCompare(b.id,'en'));
  if (!entries.length) return [];
  const covers = entries.filter(model=>STUDIO_LIBRARY_THUMBNAILS[model.id] || STUDIO_DISCOVERY_PREVIEWS[model.id]);
  const cover = covers.length ? covers[((ordinal % covers.length) + covers.length) % covers.length] : null;
  return [{id,label,entries,cover}];
 });
}

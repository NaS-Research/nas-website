import {studioModelTaxonomy} from './library-taxonomy.mjs';
import {getChicagoDayOrdinal} from './model-of-the-day.mjs';
import {STUDIO_DISCOVERY_PREVIEWS, STUDIO_LIBRARY_THUMBNAILS} from './studio-library-thumbnails.mjs';

const shelves = [
 ['galaxies', 'Galaxies', ['Galaxy'], ['milky-way']],
 ['black-holes', 'Black Holes', ['Black hole'], ['sagittarius-a']],
 ['stars', 'Stars', ['Star'], ['sun']],
 ['planets', 'Planets', ['Planet'], ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']],
 ['moons', 'Moons', ['Natural satellite'], ['moon','io','europa','ganymede','callisto','titan','enceladus','triton','charon']],
 ['dwarf-planets', 'Dwarf Planets', ['Dwarf planet'], ['ceres','pluto']],
 ['small-bodies', 'Asteroids', ['Asteroid'], ['bennu','vesta']],
 ['comets', 'Comets', ['Comet'], ['active-comet']],
];

const moonParents = {
 moon:'Earth', io:'Jupiter', europa:'Jupiter', ganymede:'Jupiter', callisto:'Jupiter', titan:'Saturn', enceladus:'Saturn', triton:'Neptune', charon:'Pluto',
};

export function astronomyMoonParent(model) {
 return model.taxonomy?.parentPlanet ?? moonParents[model.id];
}

export function studioAstronomyShelves(models, now) {
 const ordinal = getChicagoDayOrdinal(now);
 return shelves.flatMap(([id,label,types,order])=>{
  const rank = new Map(order.map((modelId,index)=>[modelId,index]));
  const entries = models.filter(model=>types.includes(studioModelTaxonomy(model).subcollection))
   .sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity) ||
    a.label.localeCompare(b.label,'en') || a.id.localeCompare(b.id,'en'));
  if (!entries.length) return [];
  const covers = entries.filter(model=>STUDIO_LIBRARY_THUMBNAILS[model.id] || STUDIO_DISCOVERY_PREVIEWS[model.id]);
  const cover = covers.length ? covers[((ordinal % covers.length) + covers.length) % covers.length] : null;
  return [{id,label,entries,cover}];
 });
}

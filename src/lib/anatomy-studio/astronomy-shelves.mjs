import {collectionShelves} from './library-shelves.mjs';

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
 return collectionShelves(models, now, 'astronomy', shelves);
}

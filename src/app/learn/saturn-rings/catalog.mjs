import posters from './posters.json' with {type: 'json'};

export const PATH = "/institute/saturn-rings";
export const STORAGE_KEY = "nas.learn.saturn-rings.v1";
export const sections = ["rings"];
export const entry = {
  href: PATH, title: "Saturn’s Rings", subject: "Astronomy", type: "Module",
  description: "Zoom in on Saturn’s icy rings and see why they almost vanish when viewed from the side.",
  detail: "1 lesson", updatedAt: "2026-12-17",
  cover: {
    src: posters[1440], width: 1440, height: 1440, thumbnail: posters[256],
    srcSet: Object.entries(posters).map(([width, url]) => url + " " + width + "w").join(", "),
  },
  topics: ["Saturn", "Planetary rings", "Water ice", "Orbits", "Solar system", "Cassini", "Viewing angle"],
  recommendationTags: ["astronomy", "solar-system", "planetary-science", "saturn", "orbital-motion", "gravity", "planetary-rings"],
};

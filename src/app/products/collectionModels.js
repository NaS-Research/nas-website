import { PUBLIC_STUDIO_MODELS } from "@/lib/anatomy-studio/public-registry.mjs";
import { deliveryBlock } from "@/lib/anatomy-studio/registry.mjs";
import { STUDIO_LIBRARY_THUMBNAILS, STUDIO_DISCOVERY_PREVIEWS } from "@/lib/anatomy-studio/studio-library-thumbnails.mjs";

// Curated membership keeps future Studio releases separate from this collection.
const groups = [
  ["Planets", "mercury venus earth mars jupiter saturn uranus neptune"],
  ["Moons", "moon io europa ganymede callisto enceladus titan triton charon"],
  ["Dwarf planets", "ceres pluto"],
  ["Asteroids & comets", "bennu vesta active-comet"],
  ["Sun & galaxy", "sun milky-way sagittarius-a"],
];
const parents = {moon:"Earth", io:"Jupiter", europa:"Jupiter", ganymede:"Jupiter", callisto:"Jupiter", enceladus:"Saturn", titan:"Saturn", triton:"Neptune", charon:"Pluto"};
const types = {sun:"Star", "milky-way":"Spiral galaxy", "sagittarius-a":"Black hole", "active-comet":"Comet", bennu:"Asteroid", vesta:"Asteroid"};

export const collectionModels = groups.flatMap(([group, ids]) => ids.split(" ").flatMap(id => {
  const model = PUBLIC_STUDIO_MODELS.find(item => item.id === id);
  if (!model || model.deliveryScope !== "nas-public-website" || deliveryBlock(model)) return [];
  const cover = STUDIO_DISCOVERY_PREVIEWS[id];
  const image = cover ? cover + "-640.webp" : STUDIO_LIBRARY_THUMBNAILS[id] || model.thumbnailURL;
  if (!image) return [];
  const kind = parents[id] ? "Moon of " + parents[id] : types[id] || (group === "Planets" ? "Planet" : "Dwarf planet");
  return [{id, group, image, kind, title:model.label, href:"/institute/3d-studio?model=" + id + (process.env.NAS_COLLECTION_LOCAL_PREVIEW === "1" ? "&assetDelivery=cdn-rollout" : "")}];
}));
export const highlights = ["earth","jupiter","saturn","europa","pluto","sagittarius-a"]
  .map(id => collectionModels.find(item => item.id === id)).filter(Boolean);

const galaxy = collectionModels.find(item => item.id === "milky-way");
export const galaxyPoster = galaxy && (PUBLIC_STUDIO_MODELS.find(item => item.id === galaxy.id)?.thumbnailURL || galaxy.image);

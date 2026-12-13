import {editorialStills} from '../anatomy-release-preview/editorial-media.mjs';
import {HOME_MODEL_ROSTER} from './home-model-roster.mjs';
import {PUBLIC_STUDIO_ORGANS} from './public-registry.mjs';
import {REGIONS} from './regions.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from './studio-library-thumbnails.mjs';

export const INSTITUTE_MODEL_ROSTER = PUBLIC_STUDIO_ORGANS.map(model => {
  const {id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
    byteBudget, structures, preserveMaterials, viewProfile, rights, studioInfo} = model;
  const editorial = editorialStills.find(still => still.id === id && still.sourceModelSHA256 === sourceSHA256);
  const home = HOME_MODEL_ROSTER.find(entry => entry.id === id);

  return {
    id,
    asset: {
      id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
      byteBudget, structures, preserveMaterials, viewProfile,
      rights: {publicWebsiteUseAuthorized: rights.publicWebsiteUseAuthorized},
    },
    image: editorial?.src ?? home?.image ?? model.thumbnailURL ?? STUDIO_LIBRARY_THUMBNAILS[id],
    alt: editorial?.alt ?? home?.alt ?? `3D model of ${label.toLowerCase()}`,
    description: studioInfo.description,
    category: studioInfo.system,
    regions: REGIONS[id] ?? [],
  };
});

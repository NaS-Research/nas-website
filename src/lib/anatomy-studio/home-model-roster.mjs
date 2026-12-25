import {editorialStills} from '../anatomy-release-preview/editorial-media.mjs';
import {PUBLIC_STUDIO_MODELS} from './public-registry.mjs';
import {studioPublicLibraryModels} from './hand-forearm-views.mjs';
import {STUDIO_LIBRARY_THUMBNAILS, STUDIO_DISCOVERY_PREVIEWS} from './studio-library-thumbnails.mjs';

const localImage = /^\/(?:studio\/anatomy|learn|anatomy-release-preview)\/[\w/-]+\.(?:webp|jpe?g|png|svg|avif)$/;
const publicPoster = /^https:\/\/d2jscton1nmbq9\.cloudfront\.net\/models\/[a-z0-9-]+\/[a-f0-9]{64}\/poster\.(?:png|jpg|webp)$/;

// Mix the daily order independently of the alphabetical Studio shelves.
function rank(id) {
  let value = 2166136261;
  for (const ch of id) value = Math.imul(value ^ ch.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function dailyStudioModels(catalog) {
  const seen = new Set();
  const eligible = catalog.flatMap(model => {
    const {id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
      byteBudget, structures, preserveMaterials, viewProfile, lighting, studioInfo, rights} = model;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id ?? '') || seen.has(id) ||
        deliveryScope !== 'nas-public-website' || deliveryApproved !== true || publicationApproved !== true ||
        rights?.publicWebsiteUseAuthorized !== true || model.hidden || model.broken || model.scheduled ||
        !/^[a-f0-9]{64}$/.test(sourceSHA256) || !Number.isSafeInteger(byteBudget) || byteBudget <= 0 ||
        !/^\/(?:studio\/anatomy|learn\/pharmacy\/models)\/[\w/-]+\.glb$/.test(deliveryURL) ||
        !Array.isArray(structures) || !label?.trim() || !studioInfo?.description?.trim()) return [];

    const editorial = editorialStills.find(still => still.id === id && still.sourceModelSHA256 === sourceSHA256);
    const preview = STUDIO_DISCOVERY_PREVIEWS[id];
    const image = [editorial?.src, preview && preview+'-640.webp', model.thumbnailURL, STUDIO_LIBRARY_THUMBNAILS[id]]
      .find(path => (localImage.test(path) || publicPoster.test(path)) && !/placeholder|missing|default|draft/i.test(path));
    if (!image) return [];
    seen.add(id);
    return [{
      id, title:label, description:studioInfo.description, image, href:'/institute/3d-studio?model='+id,
      alt:editorial?.alt || '3D model of '+label,
      category:studioInfo.system || studioInfo.subtitle || '3D Studio',
      asset: {
        id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
        byteBudget, structures, preserveMaterials, viewProfile, lighting,
        taxonomy:{scale:model.taxonomy?.scale,...(viewProfile?.atomicViews?{collection:model.taxonomy.collection}:{})},
        astronomy:model.taxonomy?.collection === 'astronomy', fallbackPoster:image,
        rights:{publicWebsiteUseAuthorized:true},
      },
    }];
  });
  return studioPublicLibraryModels(eligible).sort((a,b) => rank(a.id)-rank(b.id) || a.id.localeCompare(b.id,'en'));
}

export const HOME_MODEL_ROSTER = dailyStudioModels(PUBLIC_STUDIO_MODELS);

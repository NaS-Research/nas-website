import {HAND_FOREARM_ID,HAND_FOREARM_SEARCH,WRIST_CUTAWAY_ID,studioLibraryId,studioPublicLibraryModels} from './hand-forearm-views.mjs';
import {ATORVASTATIN_COVER} from './atorvastatin-tablet-delivery.mjs';
import {PUBLIC_STUDIO_MODELS} from "./public-registry.mjs";
import {STUDIO_LIBRARY_THUMBNAILS,STUDIO_DISCOVERY_PREVIEWS} from "./studio-library-thumbnails.mjs";
import {BIOLOGICAL_GROUPS,MODEL_COLLECTIONS,MODEL_SCALES,studioModelTaxonomy} from "./library-taxonomy.mjs";
import {completePageMetadata} from "../pageMetadata.mjs";

export const PUBLIC_STUDIO_PATH="/institute/3d-studio";
const validId=/^[a-z0-9]+(?:-[a-z0-9]+)*(?![\s\S])/;
const modelHref=id=>PUBLIC_STUDIO_PATH+"?model="+id;
const studioName="NaS 3D Studio";
const studioDescription="Explore anatomy, medicines, devices, and worlds beyond Earth in interactive 3D.";
const studioCover={url:"/research/3d-studio/octopus-cover-poster-v2.jpg",alt:"An octopus arm cutaway in NaS 3D Studio"};

// Match the guest viewer's release gate. Explicit public fields only; never export
// the mesh registry, delivery URLs, private entries, or validation/source records.
const publicModels=PUBLIC_STUDIO_MODELS.filter(model=>validId.test(model.id) &&
 model.deliveryScope==="nas-public-website" && model.deliveryApproved===true &&
 model.publicationApproved===true && model.rights?.publicWebsiteUseAuthorized===true);
const modelsById=new Map(publicModels.map(model=>[model.id,model]));

export const publicStudioSearchRecords=Object.freeze(studioPublicLibraryModels(publicModels).map(model=>{
 const tax=studioModelTaxonomy(model);
 return Object.freeze({
  href:modelHref(model.id), title:model.label, category:"3D Studio",
  description:model.studioInfo?.description ?? model.studioInfo?.subtitle ?? "Explore this model in NaS 3D Studio.",
  keywords:Object.freeze([
   model.id, ...(model.id===HAND_FOREARM_ID?HAND_FOREARM_SEARCH:[]), model.studioInfo?.subtitle, model.studioInfo?.system, MODEL_COLLECTIONS[tax.collection],
   MODEL_SCALES[tax.scale], tax.subcollection, tax.taxon,
   ...tax.biologicalGroups.map(group=>BIOLOGICAL_GROUPS[group]), ...tax.systems,
  ].filter(Boolean)),
 });
}));

function approvedImage(model) {
 const discovery=STUDIO_DISCOVERY_PREVIEWS[model.id];
 const image=(discovery ? discovery+"-640.webp" : "") ||
  STUDIO_LIBRARY_THUMBNAILS[model.id] || model.thumbnailURL || "";
 if(model.id==='atorvastatin-tablet'&&image===ATORVASTATIN_COVER)
  return {url:image,alt:'Opposite faces of one generic atorvastatin 10 mg tablet, marked A 53 and 10'};
 // Only accept actual release assets: no untrusted requests or private image URLs.
 const isLipoproteinPoster=model.id==="lipoprotein-cutaway" &&
  image==="https://d2jscton1nmbq9.cloudfront.net/models/lipoprotein-cutaway/8dc437fb7ec9467d3740c12a927201e45894e19832a7af18b9b047ed8de90b3f/poster.png";
 const isApoBPoster=model.id==="apob-100" && image==="https://d2jscton1nmbq9.cloudfront.net/models/apob-100/3da487e110d8f706d67375e8fa49945718dd156bfcce7e940a0dcf99c921dc60/poster.png";
 const isLDLRPoster=model.id==="ldlr-docking" && image==="https://d2jscton1nmbq9.cloudfront.net/models/ldlr-docking/643fc2501bf96f8ae97346d4fe8a5e61785d056173587fbd7a2229776926dcac/poster.png";
 return isLipoproteinPoster || isApoBPoster || isLDLRPoster || /^(?:\/studio\/anatomy\/(?:library-thumbnails|discovery-previews)\/[a-z0-9-]+\.(?:webp|jpe?g|png)|https:\/\/d2jscton1nmbq9\.cloudfront\.net\/models\/[a-z0-9-]+\/[a-f0-9]{64}\/poster\.jpg)$/.test(image)
  ? {url:image,alt:model.label+" in NaS 3D Studio"}
  : studioCover;
}

export function publicStudioMetadata(modelId) {
 if(modelId==='hydrogen')modelId='hydrogen-1';
 if(modelId==='helium')modelId='helium-4';
 if(modelId==='lithium')modelId='lithium-7';
 if(modelId==='beryllium')modelId='beryllium-9';
 if(modelId==='boron')modelId='boron-11';
 if(modelId==='carbon')modelId='carbon-12';
 if(modelId==='nitrogen')modelId='nitrogen-14';
 if(modelId==='oxygen')modelId='oxygen-16';
 if(modelId==='fluorine')modelId='fluorine-19';
 if(modelId==='neon')modelId='neon-20';
 if(modelId==='sodium')modelId='sodium-23';
 if(modelId==='magnesium')modelId='magnesium-24';
 if(modelId==='aluminum')modelId='aluminum-27';
 if(modelId==='silicon')modelId='silicon-28';
 if(modelId==='phosphorus')modelId='phosphorus-31';
 if(modelId==='sulfur')modelId='sulfur-32';
 if(modelId==='chlorine')modelId='chlorine-35';
 if(modelId==='argon')modelId='argon-40';
 if(modelId==='potassium')modelId='potassium-39';
 if(modelId==='calcium')modelId='calcium-40';
 if(modelId==='scandium')modelId='scandium-45';
 if(modelId==='titanium')modelId='titanium-48';
 if(modelId==='vanadium')modelId='vanadium-51';
 if(modelId==='chromium')modelId='chromium-52';
 if(modelId==='manganese')modelId='manganese-55';
 if(modelId==='iron')modelId='iron-56';
 if(modelId==='cobalt')modelId='cobalt-59';
 if(modelId==='nickel')modelId='nickel-58';
 if(modelId==='copper')modelId='copper-63';
 if(modelId==='zinc')modelId='zinc-64';
 if(modelId==='gallium')modelId='gallium-69';
 if(modelId==='germanium')modelId='germanium-74';
 if(modelId==='arsenic')modelId='arsenic-75';
 if(modelId==='selenium')modelId='selenium-80';
 if(modelId==='bromine')modelId='bromine-79';
 if(modelId==='krypton')modelId='krypton-84';
 if(modelId==='rubidium')modelId='rubidium-85';
 if(modelId==='strontium')modelId='strontium-88';
 if(modelId==='yttrium')modelId='yttrium-89';
 if(modelId==='zirconium')modelId='zirconium-90';
 if(modelId==='niobium')modelId='niobium-93';
 if(modelId==='molybdenum')modelId='molybdenum-98';
 if(modelId==='technetium')modelId='technetium-97';
 if(modelId==='ruthenium')modelId='ruthenium-102';
 if(modelId==='rhodium')modelId='rhodium-103';
 if(modelId==='palladium')modelId='palladium-106';
 if(modelId==='silver')modelId='silver-107';
 if(modelId==='cadmium')modelId='cadmium-114';
 const model=typeof modelId==="string" && validId.test(modelId) ? modelsById.get(modelId) : undefined;
 const variant=model?.id===WRIST_CUTAWAY_ID&&modelsById.has(HAND_FOREARM_ID);
 const title=model ? (variant?"Hand and Forearm: Cutaway":model.label)+" | "+studioName : studioName;
 const description=model?.studioInfo?.description ?? studioDescription;
 return completePageMetadata({
  title,description,
  alternates:{canonical:model ? modelHref(variant?studioLibraryId(model.id):model.id) : PUBLIC_STUDIO_PATH},
  openGraph:{images:[model ? approvedImage(model) : studioCover]},
 });
}

import {HYDROGEN_ONE,HYDROGEN_TWO,HYDROGEN_THREE} from './hydrogen-1.mjs';
import {HELIUM_THREE,HELIUM_FOUR} from './helium-4.mjs';
import {LITHIUM_SIX,LITHIUM_SEVEN} from './lithium-7.mjs';
import {BERYLLIUM_NINE} from './beryllium-9.mjs';
import {BORON_TEN} from './boron-10.mjs';
import {BORON_ELEVEN} from './boron-11.mjs';
import {CARBON_TWELVE} from './carbon-12.mjs';
import {CARBON_THIRTEEN} from './carbon-13.mjs';
import {NITROGEN_FOURTEEN} from './nitrogen-14.mjs';
import {ISOTOPE_MODELS} from './nitrogen-to-silicon.mjs';
import {ACTIVE_COMET_NUCLEUS,ACTIVE_COMET_POSTER,ACTIVE_COMET_MODEL_PATH} from './active-comet-delivery.mjs';
import {ATORVASTATIN_TABLET_SHA,ATORVASTATIN_TABLET_BYTES,ATORVASTATIN_TABLET_PATH,ATORVASTATIN_COVER,ATORVASTATIN_LABEL} from './atorvastatin-tablet-delivery.mjs';
import {ASTRONOMY_SPIN,withAstronomySpin} from './astronomy-spin.mjs';
import {ALBUTEROL_MODELS} from '../albuterol-models.mjs';
import {ATELIER_ORGANS} from './registry.mjs';
import {PRIVATE_STUDIO_MODELS,sortStudioModels} from './studio-model-catalog.mjs';
// Explicit original-nine identity allowlist; unrelated private records never inherit public use.
const RELEASED_SHA256=Object.freeze({
  "brain": "2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811",
  "eyeball": "584337a2efc7d3c03d7326ca930217c4f7e5eca0a32a8cec141c7388ecc8a1c7",
  "heart": "ef48b43442dbbe2819d6035f8bbf1391d2c3fefbe842863c9c7c1a22cc6cd748",
  "intestine": "d4423ba0c8f08ac7652396e2530482f874e4964a9c3f1b71440f0493048bea26",
  "kidneys": "e3e0a58372d794d68b181d1d453ff4362da972667c28711e153c5f34064cf165",
  "liver": "e4f11a9c0762eb9dc4309dcd0d5c3e3958ccacab915267da4e7775894b674990",
  "lungs": "81617c9fc2f2b7bf1e7d874b89614c89b09f2f68318e64997c68c948cfa9abdc",
  "pancreas": "e5213bf8ed66e8ed4eb2a9d1c7a6922fb926eac85de8c5979e780ca1abcaf1c3",
  "skin": "8183ffe3527b3f071c41c55e41ffaf673df8d02a1405e95e644ac5d89cd6f5f9"
});
const originalNine=Object.freeze(ATELIER_ORGANS.filter(asset=>RELEASED_SHA256[asset.id]===asset.sourceSHA256).map(asset=>Object.freeze({...asset,deliveryScope:'nas-public-website',publicationApproved:true,rights:Object.freeze({...asset.rights,publicWebsiteUseAuthorized:true})})));


// Founder-authorized website promotion of explicitly identified models.
// Prior appearance-only records remain historical; no anatomical validation or
// unrestricted third-party redistribution license is asserted by this release.
const NOVEMBER_5_ADDITIONS_SHA256=Object.freeze({
 'internal-heart-cutaway':'651172e11c3b8aacee8fee57c5060a68f8ff0800552f1886c752c4bfbc2d6bf0',
 'normal-rbc':'8f6f1bec9b688bf794eaf8eb5586030770b4425de7d2879241158c9666a222bf',
 'lymphocyte':'0f863c95a2f253c5c621eb7cf2d22a7f5a15bd628881d14cc605b1dbf407f6c1',
 'eosinophil':'c817e35642155ba29145198bfb1908aec7b86f99c179bbcbb1dd82b4d5b40faf'
});
const PREVIOUS_PUBLIC_ADDITIONS_SHA256=Object.freeze({
 ...NOVEMBER_5_ADDITIONS_SHA256,
 'bronchial-tree':'3fe4ca52de8a4ab1a05d3287891c05b24df0100b7aaa2e070d8ad120e20167bb',
 'platelet-resting':'e8e5e937a06d16eb71c1f90ba8472530885a4888d3f63ab882fa67f071a2d8f7',
 'platelet-activated':'ec1dda33154a0d58d507afdbe313d5eed759a84795e83efdc6e8674a46b7ee44',
 'alveolar-acinus':'0ce9262057452db81f10c2711b0e73b6950f3f55ee082d8b9d98c822b8e9c06f'
});
// The public viewer has its own compact transports; private and article records retain their identities.
const COMPACT_DELIVERIES = Object.freeze({
 'alveolar-acinus': Object.freeze({sourceSHA256:'2818916c7903939b1217e7e367f2587040b0e78d1cb6e3dd4d3024f20fa02af7',bytes:5495644}),
 'bronchial-tree': Object.freeze({sourceSHA256:'2fda8948e0dd8d405ff5a9017715f82ea093c5d316d142df870fd9892eab1917',bytes:5863604}),
 'internal-heart-cutaway': Object.freeze({sourceSHA256:'707c4f6d2ec437dad61dcf55e5a055c43f9d40e2442f60c145f9e6e548cd9cca',bytes:5122124}),
 'platelet-resting': Object.freeze({sourceSHA256:'2cad150ef1d4091624a5e682afe9155b27fdd086ea037fb47079399a1f8b16c5',bytes:3642004}),
 'platelet-activated': Object.freeze({sourceSHA256:'85153b6a5f4a6b8c92a8230566d647717496bb9b06c9d786bbeb6a70193f0339',bytes:3892852}),
 'normal-rbc': Object.freeze({sourceSHA256:'6c4568800bda58068c3d1f838612d53abadd7916c2bbee5877d1d53e841e55be',bytes:2551080}),
 'eosinophil': Object.freeze({sourceSHA256:'a1358556326af3d1c6980eb130543025cbe7afa562dc520b3e86824d9948dab4',bytes:3810768}),
 'lymphocyte': Object.freeze({sourceSHA256:'2a9fd757297fd5495c922c02611ec368f7db5bee7ef968e6351276b29382711c',bytes:3984808}),
});
export const PUBLIC_ADDITIONS_SHA256 = Object.freeze(Object.fromEntries(
 Object.keys(PREVIOUS_PUBLIC_ADDITIONS_SHA256).map(id => [id, COMPACT_DELIVERIES[id].sourceSHA256])
));
const additions = PRIVATE_STUDIO_MODELS.filter(asset =>
 PREVIOUS_PUBLIC_ADDITIONS_SHA256[asset.id] === asset.sourceSHA256
).map(asset => {
 const {sourceSHA256, bytes} = COMPACT_DELIVERIES[asset.id];
 return Object.freeze({
  ...asset, sourceSHA256, bytes, byteBudget:bytes,
  deliveryURL:`/studio/anatomy/nas/${asset.id}-${sourceSHA256.slice(0,16)}.glb`,
  deliveryScope:'nas-public-website', publicationApproved:true,
  rights:Object.freeze({...asset.rights, publicWebsiteUseAuthorized:true}),
 });
});
if(originalNine.length!==9||additions.length!==8)throw Error('The public Studio model identities do not match this release.');
export const PUBLIC_STUDIO_RELEASE=Object.freeze({version:'1.2.0',dateISO:'2026-11-17',addedModelIDs:Object.freeze(Object.keys(PUBLIC_ADDITIONS_SHA256)),scientificValidationClaimed:false});
export const PUBLIC_STUDIO_ORGANS=Object.freeze(sortStudioModels([...originalNine,...additions]));

const medicationInfo = {
 'generic-capped-inhaler': {
  label:'Albuterol Metered-Dose Inhaler',
  subtitle:'Generic device model',
  subcollection:'Inhalers',
  description:'A generic capped albuterol inhaler showing the exterior of a metered-dose device.',
  view:'Device model',
 },
 'perrigo-8-5-g-carton': {
  label:'Albuterol Metered-Dose Inhaler — Carton',
  subtitle:'Perrigo · 8.5 g carton',
  subcollection:'Packaging',
  description:'The exterior carton for Perrigo’s 8.5 g albuterol sulfate inhalation aerosol.',
  view:'Packaging model',
 },
};

const medicationModels = ALBUTEROL_MODELS.filter(asset =>
 Object.hasOwn(medicationInfo, asset.id) &&
 asset.deliveryScope === 'nas-public-website' && asset.deliveryApproved === true &&
 asset.publicationApproved === true && asset.rights?.publicWebsiteUseAuthorized === true
).map(asset => {
 const {label, subtitle, subcollection, description, view} = medicationInfo[asset.id];
 return Object.freeze({
  ...asset, label,
  taxonomy:Object.freeze({collection:'medications', biologicalGroups:Object.freeze(['human']),
   scale:'macroscopic', systems:Object.freeze(['Respiratory']), subcollection}),
  studioInfo:Object.freeze({system:'Respiratory system', subtitle, description, view,
   href:'/institute/drug-library/albuterol#albuterol-3d'}),
 });
});

// These compact oral models are exclusive to the Studio library.
const oralAnatomyModels = [
 {
  id:'parotid-acinus-and-duct-cutaway', label:'Parotid acinus and duct cutaway',
  sourceSHA256:'74f6e8fb1ceba05f49bfc5aa9a8a60e88ec11d36b76ea7fe4f6682ebafc93fe3', bytes:3816984,
  collection:'cells-tissues', scale:'microscopic',
  description:'A cutaway of a parotid salivary gland acinus and its adjoining duct, showing the exposed duct recess and visible lining.',
 },
 {
  id:'taste-bud-cutaway', label:'Taste bud cutaway',
  sourceSHA256:'917e70edafb88880f124dcbb5104aae08209ffe73789c1b39913693ed5a1b972', bytes:2318992,
  collection:'cells-tissues', scale:'microscopic',
  description:'A single taste bud in cutaway, with the modeled cell bundle and basal fibers visible.',
 },
 {
  id:'whole-tongue', label:'Whole tongue',
  sourceSHA256:'5a3db5d54278cabb1411ba84095dc20ddb51731c89c1510793d95eb8c9fec552', bytes:2544700,
  collection:'anatomy', scale:'macroscopic',
  description:'A whole-tongue surface model showing the visible papillae and surrounding contours.',
 },
].map(({id, label, sourceSHA256, bytes, collection, scale, description}) => Object.freeze({
 id, label, sourceSHA256, bytes, byteBudget:bytes,
 deliveryURL:`/studio/anatomy/nas/${id}-${sourceSHA256.slice(0,16)}.glb`,
 structures:Object.freeze([{id, label}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),
 preserveMaterials:true,
 taxonomy:Object.freeze({collection, biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Digestive']), scale, subcollection:'Oral anatomy'}),
 studioInfo:Object.freeze({system:'Digestive system', subtitle:'Oral anatomy', description,
  view:'Illustrative model'}),
}));

const metforminBottle = Object.freeze({
 id:'metformin-bottle', label:'Metformin 500 mg — Bottle',
 deliveryURL:'/learn/pharmacy/models/metformin/heritage-metformin-bottle-v03-2473dee553ebbfb6.glb',
 sourceSHA256:'2473dee553ebbfb6732c7eaeb3f082ad37b791956dcc5163fc23767159095f46', byteBudget:1048668,
 structures:[{id:'metformin-bottle', label:'Metformin bottle'}],
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'medications', biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic', systems:Object.freeze(['Endocrine']), subcollection:'Packaging'}),
 studioInfo:Object.freeze({system:'Endocrine system', subtitle:'500 tablets · Heritage',
  description:'Metformin hydrochloride 500 mg tablet packaging. The bottle is labeled for 500 tablets and carries the Heritage name.',
  view:'Packaging model', href:'/institute/drug-library/metformin'}),
});

const metforminTablet = Object.freeze({
 id:'metformin-tablet', label:'Metformin 500 mg — Tablet',
 deliveryURL:'/studio/anatomy/nas/metformin-tablet-35216267fa595097.glb',
 sourceSHA256:'35216267fa595097fc9cc0e6065a0deb6656f0978b4a71a76f5fc73b2cc8cb38', bytes:4635244, byteBudget:4635244,
 structures:Object.freeze([{id:'metformin-tablet',label:'Metformin tablet'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'medications',biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic',systems:Object.freeze(['Endocrine']),subcollection:'Oral tablet'}),
 studioInfo:Object.freeze({
  system:'Endocrine system', subtitle:'001 / 500 imprint',
  description:'A single round, film-coated metformin hydrochloride tablet. Rotate it to see “001” on one face and “500” on the other.',
  view:'Tablet exterior', href:'/institute/drug-library/metformin',
  source:Object.freeze({label:'DailyMed · Dosage forms and strengths',href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5073c482-952c-400c-afff-64380f133bc8'}),
 }),
});

const klorConTablet=Object.freeze({
 id:'klor-con-10-tablet', label:'Klor-Con 10 — Tablet',
 deliveryURL:'/studio/anatomy/nas/klor-con-10-tablet-bcb2a3825a144f5d.glb', thumbnailURL:'/studio/anatomy/library-thumbnails/klor-con-10-tablet-4f1d089fd1ac99ec.webp',
 sourceSHA256:'bcb2a3825a144f5ddc36cdf7ec5815053efa3286ff72e28f4575a841efa13e26', bytes:5823280, byteBudget:5823280,
 structures:Object.freeze([{id:'klor-con-10-tablet',label:'Klor-Con 10 tablet'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true, lighting:'tablet-deboss',
 viewProfile:Object.freeze({stillFallback:true, highDetail:true, minDistance:3, maxDistance:35,
  openingDirection:Object.freeze([0.2395675, 0.1391731, 0.9608529]),
  openingFrame:Object.freeze({width:5.4482,height:5.4482,fov:32,up:Object.freeze([0,1,0])}),
 }),
 taxonomy:Object.freeze({collection:'medications',biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic',systems:Object.freeze([]),subcollection:'Oral tablet'}),
 studioInfo:Object.freeze({
  system:'Electrolyte replacement', subtitle:'Potassium chloride · 10 mEq per tablet',
  description:'Turn the tablet to see the recessed KC and 10, then compare the smooth reverse face.', view:'The bevel, thickness, finish and depth of the imprint are illustrative. Do not use this model to identify a pill.',
  href:'/institute/drug-library/potassium-chloride#klor-con-10',
  source:Object.freeze({label:'DailyMed · Klor-Con extended-release tablets',href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1ff53330-065c-4213-9c0c-ac498621d09d'}),
 }),
});
const klorConBottle=Object.freeze({
 id:'klor-con-10-bottle', label:'Klor-Con 10 — Bottle',
 deliveryURL:'/studio/anatomy/nas/klor-con-10-bottle-4b07148edb8d2a8c.glb', thumbnailURL:'/studio/anatomy/library-thumbnails/klor-con-10-bottle-fe09797baacf9fe3.webp',
 sourceSHA256:'4b07148edb8d2a8c37838bccd53163bcd24bed4d57828d2d6acb3c9733df4879', bytes:1933864, byteBudget:1933864,
 structures:Object.freeze([{id:'klor-con-10-bottle',label:'Klor-Con 10 bottle'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true, lighting:'balanced',
 viewProfile:Object.freeze({stillFallback:true, highDetail:true, minDistance:3, maxDistance:35,
  openingDirection:Object.freeze([0.1041307, 0.0871557, 0.9907374]),
  openingFrame:Object.freeze({width:3.25,height:5.2768,fov:32,up:Object.freeze([0,1,0])}),
 }),
 taxonomy:Object.freeze({collection:'medications',biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic',systems:Object.freeze([]),subcollection:'Packaging'}),
 studioInfo:Object.freeze({
  system:'Electrolyte replacement', subtitle:'Potassium chloride · 10 mEq per tablet',
  description:'Compare the strength per tablet with the number of tablets in the bottle. These numbers describe different things.', view:'The bottle shape, label layout and closure are illustrative. The cap does not simulate a working safety mechanism. This model is for education only.',
  href:'/institute/drug-library/potassium-chloride#klor-con-10',
  source:Object.freeze({label:'DailyMed · Klor-Con extended-release tablets',href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1ff53330-065c-4213-9c0c-ac498621d09d'}),
 }),
});

const atorvastatinTablet=Object.freeze({
 id:'atorvastatin-tablet',label:'Atorvastatin 10 mg — Tablet',
 deliveryURL:ATORVASTATIN_TABLET_PATH,thumbnailURL:ATORVASTATIN_COVER,
 sourceSHA256:ATORVASTATIN_TABLET_SHA,bytes:ATORVASTATIN_TABLET_BYTES,byteBudget:ATORVASTATIN_TABLET_BYTES,
 structures:Object.freeze([{id:'atorvastatin-tablet',label:'Atorvastatin tablet'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'tablet-deboss',
 viewProfile:Object.freeze({
  stillFallback:true,
  openingDirection:Object.freeze([0,.031,.006]),minDistance:6.85,maxDistance:42,
  openingFrame:Object.freeze({width:5.586,height:2.65,fov:16,up:Object.freeze([0,.1900217831,-.9817798138])}),
 }),
 taxonomy:Object.freeze({collection:'medications',biologicalGroups:Object.freeze(['human']),scale:'macroscopic',systems:Object.freeze(['Cardiovascular']),subcollection:'Oral tablet'}),
 studioInfo:Object.freeze({
  system:'Cardiovascular system',subtitle:'Generic 10 mg shown',
  description:'Turn the same unscored tablet over to see A 53 on one face and 10 on the other. This example follows one generic atorvastatin calcium label, not branded Lipitor.',
  view:'The label lists a 10 mm length. Rounded width and thickness are estimated. Other generic tablets and strengths may look different. For learning, not medication identification.',
  href:'/institute/drug-library/atorvastatin',
  source:Object.freeze({label:'DailyMed · Exact generic atorvastatin 10 mg label',href:ATORVASTATIN_LABEL}),
 }),
});
const lipidBilayer = Object.freeze({
 id:'lipid-bilayer', label:'Lipid bilayer',
 sourceSHA256:'960f15c097f4e49ae87eeb3cccf100c2896aa766d2a2aef2550df33bb16622f6',
 bytes:1988028, byteBudget:1988028,
 deliveryURL:'/studio/anatomy/nas/lipid-bilayer-960f15c097f4e49a.glb',
 structures:Object.freeze([{id:'lipid-bilayer', label:'Lipid bilayer'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze([]), scale:'molecular', subcollection:'Cell membranes'}),
 studioInfo:Object.freeze({system:'Cell biology', subtitle:'Cell membranes',
  description:'Two layers of phospholipids make up this model. Their heads face the fluid on either side, and their tails point inward. The two colors mark the layers.',
  view:'Membrane cutaway'}),
});

const lipoproteinCutaway = Object.freeze({
 id:'lipoprotein-cutaway', label:'Lipoprotein cutaway',
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/lipoprotein-cutaway/8dc437fb7ec9467d3740c12a927201e45894e19832a7af18b9b047ed8de90b3f/poster.png',
 sourceSHA256:'13565b9f4a1099d7cec512ba9a2c3efd296f6f86dd97a13bf978db897807c14e',
 bytes:2986248, byteBudget:2986248,
 deliveryURL:'/studio/anatomy/nas/lipoprotein-cutaway-13565b9f4a1099d7.glb',
 structures:Object.freeze([{id:'lipoprotein-cutaway', label:'Lipoprotein cutaway'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze([]), scale:'molecular', subcollection:'Lipid transport'}),
 viewProfile:Object.freeze({stillFallback:true, openingDirection:Object.freeze([0.38,0.27,1])}),
 studioInfo:Object.freeze({system:'Cell biology', subtitle:'Lipid transport',
  description:'A cutaway of an LDL-like particle shows a lipid core, one surface layer of phospholipids, and the protein ApoB-100.',
  view:'Particle cutaway'}),
});

const apob100 = Object.freeze({
 id:'apob-100', label:'ApoB-100',
 sourceSHA256:'a03a4e9c293e34e0b57892e89a0341d2220055ede7c8e8c6b0b3403a09730eee', bytes:5710668, byteBudget:5710668,
 deliveryURL:'/studio/anatomy/nas/apob-100-a03a4e9c293e34e0.glb',
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/apob-100/3da487e110d8f706d67375e8fa49945718dd156bfcce7e940a0dcf99c921dc60/poster.png',
 structures:Object.freeze([{id:'apob-100',label:'ApoB-100'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues',biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze([]),scale:'molecular',subcollection:'Lipid transport'}),
 viewProfile:Object.freeze({stillFallback:true,openingDirection:Object.freeze([0,0,1]),
  proteinContext:Object.freeze({layerNames:Object.freeze(['ldl-context']),contextPoster:'https://d2jscton1nmbq9.cloudfront.net/models/apob-100/1fed6b424d25b82648208ed4041fae6193ce93333db159841686aabf300e697b/poster.png'})}),
 studioInfo:Object.freeze({system:'Cell biology',subtitle:'Human apolipoprotein B-100',
  description:'Explore the large protein that wraps around human LDL. Switch between the protein on its own and the same structure on an illustrative LDL particle.',
  view:'Protein and particle context'}),
});

const ldlrDocking=Object.freeze({
 id:'ldlr-docking',label:'LDL Receptor Binding',
 sourceSHA256:'eabc3f677eaba5d884727bbed3ac9fd8bb444e58acca1d84aa8b4fa138a8e9e5',bytes:6554012,byteBudget:6554012,
 deliveryURL:'/studio/anatomy/nas/ldlr-docking-eabc3f677eaba5d8.glb',thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/ldlr-docking/643fc2501bf96f8ae97346d4fe8a5e61785d056173587fbd7a2229776926dcac/poster.png',
 structures:Object.freeze([{id:'ldlr-docking',label:'LDL Receptor Binding'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues',biologicalGroups:Object.freeze(['human']),systems:Object.freeze([]),scale:'molecular',subcollection:'Lipid transport'}),
 viewProfile:Object.freeze({stillFallback:true,openingDirection:Object.freeze([0,0,1])}),
 studioInfo:Object.freeze({system:'Cell biology',subtitle:'Human LDL receptor bound to ApoB-100',description:'Rotate a static, structure-derived model of the contact between human ApoB-100 and part of the LDL receptor.',view:'Bound protein complex'}),
});

const sun = Object.freeze({
 id:'sun', label:'Sun',
 sourceSHA256:'0431e9cdaf899bf103a38d3efb29ea399a857ed5ce2af0160f7eab9a93bfb541', bytes:7981188, byteBudget:7981188,
 deliveryURL:'/studio/anatomy/nas/sun-0431e9cdaf899bf1.glb',
 structures:Object.freeze([{id:'sun', label:'Sun'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'astronomy', biologicalGroups:Object.freeze([]),
  systems:Object.freeze(['Solar system']), scale:'stellar', subcollection:'Star'}),
 studioInfo:Object.freeze({system:'Solar system', subtitle:'Star',
  description:'Rotate the Sun to explore its textured surface and the glowing loops of plasma rising above it. Colors are illustrative.',
  view:'Surface and solar prominences'}),
});

const beta2Receptor = Object.freeze({
 id:'beta2-adrenergic-receptor', label:'Beta-2 adrenergic receptor',
 sourceSHA256:'0ed9f3d70f609b88e2e14c6176e0ad628f86af4037e1e34941541f51b9beada0', bytes:3341644, byteBudget:3341644,
 deliveryURL:'/studio/anatomy/nas/beta2-adrenergic-receptor-0ed9f3d70f609b88.glb',
 structures:Object.freeze([{id:'beta2-adrenergic-receptor', label:'Beta-2 adrenergic receptor'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Cellular signaling']), scale:'molecular', subcollection:'Cell signaling'}),
 studioInfo:Object.freeze({system:'Cellular signaling', subtitle:'β₂ adrenergic receptor',
  description:'Explore the seven helices that cross the membrane in this teaching model of the β₂ adrenergic receptor, a G protein-coupled receptor.',
  view:'Receptor in a lipid bilayer'}),
});

const octopusArmCutaway = Object.freeze({
 id:'octopus-arm-cutaway', label:'Octopus arm cutaway',
 sourceSHA256:'8cc56099057a4df979fafd66e164b1b9b33027039143119aaf1966ccc1f6aa1c',
 bytes:4872976, byteBudget:4872976,
 deliveryURL:'/studio/anatomy/nas/octopus-arm-cutaway.glb',
 structures:Object.freeze([{id:'octopus-arm-cutaway',label:'Octopus arm cutaway'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'comparative-anatomy',biologicalGroups:Object.freeze(['animal']),
  systems:Object.freeze([]),scale:'macroscopic',subcollection:'Cephalopods',taxon:'Octopoda'}),
 studioInfo:Object.freeze({system:'Cephalopods',subtitle:'Octopus arm',
  description:'An octopus arm with visible suckers and a cutaway showing simplified internal tissue.',
  view:'Educational reconstruction'}),
});

const humanInnerEar = Object.freeze({
 id:'human-inner-ear', label:'Human inner ear',
 sourceSHA256:'7a97956b4087998d09d71a9f905707b1124eb84e73c1930af2728c1c5d3ce7ac', bytes:5089344, byteBudget:5089344,
 deliveryURL:'/studio/anatomy/nas/human-inner-ear-7a97956b4087998d.glb',
 structures:Object.freeze([{id:'human-inner-ear',label:'Human inner ear'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'anatomy', biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic', systems:Object.freeze(['Auditory System']), subcollection:'Inner ear'}),
 studioInfo:Object.freeze({system:'Auditory System', subtitle:'Inner ear',
  description:'The inner ear, showing the spiral cochlea, the vestibule, and the three semicircular canals.',
  view:'Anatomy model'}),
});


const handAndForearm = Object.freeze({
 id:"hand-and-forearm",label:'Hand and Forearm',
 sourceSHA256:"d5b14c7c6de77d60f98d95fe175d504e2c133e4ee5ab75486db07ae0f9651492",bytes:18213016,byteBudget:18213016,
 deliveryURL:"/studio/anatomy/nas/hand-and-forearm-d5b14c7c6de77d60.glb",thumbnailURL:"https://d2jscton1nmbq9.cloudfront.net/models/hand-and-forearm/fd97dc925fa47e0f6d14a61f17970e0dbdfde2f214dd2d2077d777f4015afe6e/poster.jpg",
 structures:Object.freeze([{id:"intact-hand-and-forearm",label:'Hand and Forearm'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'balanced',
 viewProfile:Object.freeze({stillFallback:true,highDetail:true,
  // GLB v08r3 crop rim reaches normalized y=-1.896. The small camera margin
  // above its edge keeps the underside out of view without limiting azimuth.
  cropCameraMinimumY:-1.78,
  openingDirection:Object.freeze([0.12,0.095,-1]),minDistance:4.7,maxDistance:36,
  openingFrame:Object.freeze({width:2.44,height:4.55,fov:27,up:Object.freeze([0,1,0])}),
 }),
 taxonomy:Object.freeze({collection:'anatomy',biologicalGroups:Object.freeze(['human']),scale:'macroscopic',
  systems:Object.freeze(['Musculoskeletal System']),subcollection:'Upper limb'}),
 studioInfo:Object.freeze({system:'Musculoskeletal System',subtitle:'Intact hand and distal forearm',
  description:'An intact right hand and distal forearm, shown from the back and palm sides. This surface model does not expose internal structures.',
  view:'Surface anatomy'}),
});

const humanWristCutaway = Object.freeze({
 id:'human-wrist-cutaway', label:'Human wrist cutaway',
 sourceSHA256:'1f0b13773e3ab279912ecf88df9374ae03af436147368588774c27e3247b3317', bytes:19189004, byteBudget:19189004,
 deliveryURL:'/studio/anatomy/nas/human-wrist-cutaway-1f0b13773e3ab279.glb',
 structures:Object.freeze([{id:'human-wrist-cutaway',label:'Human wrist cutaway'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 viewProfile:Object.freeze({kind:'bounded-pitch-orbit', frontDirection:Object.freeze([0,0,1]),
  verticalHalfAngle:Math.PI * 35 / 180, minDistance:1.25, highDetail:true}),
 lighting:'balanced',
 taxonomy:Object.freeze({collection:'anatomy', biologicalGroups:Object.freeze(['human']),
  scale:'macroscopic', systems:Object.freeze(['Musculoskeletal System']), subcollection:'Upper limb'}),
 studioInfo:Object.freeze({system:'Musculoskeletal System', subtitle:'Palm-side wrist',
  description:'A palm-up cutaway of the wrist and base of the hand with exposed palmar nerves, vessels, and flexor tendons. An illustrative reconstruction, not a clinical scan.',
  view:'Illustrative cutaway'}),
});

// PDB 6PXV, biological assembly 1. All exports share an origin and coordinate scale.
const receptorFiles = Object.freeze({
  'ribbon':Object.freeze({deliveryURL:'/studio/anatomy/nas/insulin-receptor-6pxv-dfb69c9c2014750d.glb',
    sourceSHA256:'dfb69c9c2014750d0a05ad7fa0895026c3de5f37769765220db01cf6a6f60fc7',bytes:12791656,byteBudget:12791656}),
  'ball-stick':Object.freeze({deliveryURL:'/studio/anatomy/nas/insulin-receptor-6pxv-31de8bd42c2763c2.glb',
    sourceSHA256:'31de8bd42c2763c2a4e73b5f77a5e892c0187483652bf133804dbc1bf4bee6b8',bytes:1301496,byteBudget:1301496}),
  'surface':Object.freeze({deliveryURL:'/studio/anatomy/nas/insulin-receptor-6pxv-646fdb062eafe6cc.glb',
    sourceSHA256:'646fdb062eafe6ccad1a0bce147c9fd81dda75c3bbf9284cc09d00cf67131442',bytes:19281048,byteBudget:19281048}),
  'space-filling':Object.freeze({deliveryURL:'/studio/anatomy/nas/insulin-receptor-6pxv-fe07a52e42b2b961.glb',
    sourceSHA256:'fe07a52e42b2b96124db2b6a29c5455d32649a938a7183690bd12bd4a70406d5',bytes:375632,byteBudget:375632}),
});
const insulinReceptor6pxv = Object.freeze({
 id:'insulin-receptor-6pxv', label:'Human insulin receptor extracellular region with four bound insulin molecules · 6PXV',
 ...receptorFiles.ribbon,
 thumbnailURL:'/studio/anatomy/library-thumbnails/insulin-receptor-6pxv-e7ef4ec4d05c0390.webp',
 structures:Object.freeze([{id:'insulin-receptor-6pxv',label:'Insulin receptor complex'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Cellular signaling']), scale:'molecular', subcollection:'Cell signaling'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  openingFrame:Object.freeze({width:3.95,height:4.6,fov:21,up:Object.freeze([0,1,0])}),
  molecularFiles:receptorFiles}),
 studioInfo:Object.freeze({system:'Cellular signaling',subtitle:'Extracellular region · PDB 6PXV',
  description:'Compare the resolved extracellular region of the human insulin receptor and its four bound insulin molecules in four views of the same cryo-EM structure.',
  view:'Rotate the receptor to find the four insulin molecules in gold and orange.',
  sources:Object.freeze([{"label": "RCSB Protein Data Bank · 6PXV", "href": "https://www.rcsb.org/structure/6PXV"}, {"label": "Uchikawa et al. · Insulin receptor activation (eLife, 2019)", "href": "https://elifesciences.org/articles/48630"}])}),
});

// PDB 4EY4, assembly 1. All four files share the same origin and scale.
const ache4ey4Files = Object.freeze({
  'ribbon':Object.freeze({deliveryURL:'/studio/anatomy/nas/acetylcholinesterase-4ey4-841481ae53e570d5.glb',
    sourceSHA256:'841481ae53e570d5d3381af38f737f11a786905c29a98909420355b63a5d7b84',bytes:13485012,byteBudget:13485012}),
  'ball-stick':Object.freeze({deliveryURL:'/studio/anatomy/nas/acetylcholinesterase-4ey4-4d10b4e9e1b00115.glb',
    sourceSHA256:'4d10b4e9e1b001151e38834759da30152312a952dbcee5745cd1c77024f993d2',bytes:879444,byteBudget:879444}),
  'surface':Object.freeze({deliveryURL:'/studio/anatomy/nas/acetylcholinesterase-4ey4-214950163d8cf440.glb',
    sourceSHA256:'214950163d8cf44075f09bb9948828e5019449c606108256c2320965439f84ef',bytes:8469828,byteBudget:8469828}),
  'space-filling':Object.freeze({deliveryURL:'/studio/anatomy/nas/acetylcholinesterase-4ey4-e9220f36b4e24b14.glb',
    sourceSHA256:'e9220f36b4e24b14344cb53406fa3f097be32557b87f56f04a0a1f1c82ab1316',bytes:221628,byteBudget:221628}),
});
const ache4ey4 = Object.freeze({
 id:'acetylcholinesterase-4ey4', label:'Human acetylcholinesterase (AChE) · 4EY4',
 ...ache4ey4Files.ribbon,
 thumbnailURL:'/studio/anatomy/library-thumbnails/acetylcholinesterase-4ey4-3fc4af84244e5c48.webp',
 structures:Object.freeze([{id:'acetylcholinesterase-4ey4',label:'Acetylcholinesterase dimer'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Nervous']), scale:'molecular', subcollection:'Enzymes'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  openingFrame:Object.freeze({width:3.85,height:2.25,fov:21,up:Object.freeze([0,1,0])}),
  molecularFiles:ache4ey4Files}),
 studioInfo:Object.freeze({system:'Nervous',subtitle:'Apo catalytic dimer · PDB 4EY4',
  description:'Explore the catalytic dimer of human acetylcholinesterase in its drug-free state. Compare the protein folds and attached sugars across four views of PDB 4EY4.',
  view:'Find the teal and violet halves of the enzyme. Rotate the dimer to see where the two chains meet, then switch to Surface to trace their contours.',
  sources:Object.freeze([{"label": "RCSB Protein Data Bank · 4EY4", "href": "https://www.rcsb.org/structure/4EY4"}, {"label": "Cheung et al. · Human acetylcholinesterase structures (2012)", "href": "https://doi.org/10.1021/jm300871x"}])}),
});

// PDB 7WSM, assembly 1. All four files share the same origin and scale.
const glut4WsmFiles = Object.freeze({
  'ribbon':Object.freeze({deliveryURL:'/studio/anatomy/nas/glut4-7wsm-3c97910144e8c6d7.glb',
    sourceSHA256:'3c97910144e8c6d7244e0da67f68436176b1a06d7b549aaea2948bdc0d344788',bytes:5566784,byteBudget:5566784}),
  'ball-stick':Object.freeze({deliveryURL:'/studio/anatomy/nas/glut4-7wsm-d0663d7773ec28ed.glb',
    sourceSHA256:'d0663d7773ec28edc01f1b6befe3245d1b738db6a753dcfff9bbd41522afc714',bytes:379176,byteBudget:379176}),
  'surface':Object.freeze({deliveryURL:'/studio/anatomy/nas/glut4-7wsm-cb85a7cc7c9fd0c2.glb',
    sourceSHA256:'cb85a7cc7c9fd0c253a74c385ba927147ec16951609ff7f89ac591524dd1b32f',bytes:4339472,byteBudget:4339472}),
  'space-filling':Object.freeze({deliveryURL:'/studio/anatomy/nas/glut4-7wsm-48fedb162b104ceb.glb',
    sourceSHA256:'48fedb162b104ceba0986aef5cceabaace9b3598514fb93a950d07a5e340abdb',bytes:101844,byteBudget:101844}),
});
const glut4Wsm = Object.freeze({
 id:'glut4-7wsm', label:'Human GLUT4 bound to cytochalasin B · 7WSM',
 ...glut4WsmFiles.ribbon,
 thumbnailURL:'/studio/anatomy/library-thumbnails/glut4-7wsm-84d3ce050acd46c9.webp',
 structures:Object.freeze([{id:'glut4-7wsm',label:'Glucose transporter GLUT4'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Cellular transport']), scale:'molecular', subcollection:'Transport proteins'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  openingFrame:Object.freeze({width:1.77,height:2.32,fov:21,up:Object.freeze([0,1,0])}),
  molecularFiles:glut4WsmFiles}),
 studioInfo:Object.freeze({system:'Cellular transport',subtitle:'Inward-open glucose transporter · PDB 7WSM',
  description:'See where the inhibitor cytochalasin B binds in human glucose transporter GLUT4. Compare four views of the inward-open structure in PDB 7WSM.',
  view:'Turn the teal ribbon to find the gold inhibitor between the helices. Compare its position with the violet sugar chain on the outside of the protein.',
  sources:Object.freeze([{"label": "RCSB Protein Data Bank · 7WSM", "href": "https://www.rcsb.org/structure/7WSM"}, {"label": "Yuan et al. · Cryo-EM structure of human glucose transporter GLUT4 (2022)", "href": "https://doi.org/10.1038/s41467-022-30235-5"}])}),
});

// PDB 1AO6, assembly 1. All four files share the same origin and scale.
const serumAlbumin1ao6Files = Object.freeze({
  'ribbon':Object.freeze({deliveryURL:'/studio/anatomy/nas/human-serum-albumin-1ao6-ad5841c9f40f8afe.glb',
    sourceSHA256:'ad5841c9f40f8afe737f4f6dc80a068d5c05c02305106ff41426c13a654d2cf5',bytes:1659352,byteBudget:1659352}),
  'ball-stick':Object.freeze({deliveryURL:'/studio/anatomy/nas/human-serum-albumin-1ao6-b53c71c548ec25ff.glb',
    sourceSHA256:'b53c71c548ec25ffca76dc90f2fdf520a241e9a5ef8e445568689c5ac28ef984',bytes:11764320,byteBudget:11764320}),
  'surface':Object.freeze({deliveryURL:'/studio/anatomy/nas/human-serum-albumin-1ao6-be53961322c6c44a.glb',
    sourceSHA256:'be53961322c6c44ad4c6a8ad0e096344429e259bd526eda6e58b0d5924242e8e',bytes:5039044,byteBudget:5039044}),
  'space-filling':Object.freeze({deliveryURL:'/studio/anatomy/nas/human-serum-albumin-1ao6-e6c2eb149c673438.glb',
    sourceSHA256:'e6c2eb149c673438052a02908614a3f17840780c3bffd500ac500a0956c7aab7',bytes:9053892,byteBudget:9053892}),
});
const serumAlbumin1ao6 = Object.freeze({
 id:'human-serum-albumin-1ao6', label:'Human serum albumin · 1AO6',
 ...serumAlbumin1ao6Files.ribbon,
 thumbnailURL:'/studio/anatomy/library-thumbnails/human-serum-albumin-1ao6-5f9aff8761336fb5.webp',
 structures:Object.freeze([{id:'human-serum-albumin-1ao6',label:'Human serum albumin'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze(['Cardiovascular']), scale:'molecular', subcollection:'Transport proteins'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  openingFrame:Object.freeze({width:2.95,height:2.2,fov:21,up:Object.freeze([0,1,0])}),
  molecularFiles:serumAlbumin1ao6Files}),
 studioInfo:Object.freeze({system:'Cardiovascular',subtitle:'Chain A · PDB 1AO6',
  description:'Explore the folds of a human blood plasma protein in four views. This model shows chain A from PDB 1AO6.',
  view:'Follow the coils in Ribbon, then switch to Surface to see how the folds shape the outside of the protein.',
  sources:Object.freeze([{"label": "RCSB Protein Data Bank · 1AO6", "href": "https://www.rcsb.org/structure/1AO6"}, {"label": "Sugio et al. · Human serum albumin (1999)", "href": "https://pubmed.ncbi.nlm.nih.gov/10388840/"}])}),
});

// Standalone ion. No binding pose.
const calciumIon = Object.freeze({
 id:'calcium-ion', label:'Calcium ion (Ca²⁺)',
 deliveryURL:'/studio/anatomy/nas/calcium-ion-afc6593906fb1798.glb',
    sourceSHA256:'afc6593906fb17988a75a41167441a35666dc4b08ad6752f8f0f985772dc45d6',bytes:93368,byteBudget:93368,
 thumbnailURL:'/studio/anatomy/library-thumbnails/calcium-ion-224bb00f9eb36329.webp',
 structures:Object.freeze([{id:'calcium-ion',label:'Calcium ion'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze([]),
  systems:Object.freeze([]), scale:'molecular', subcollection:'Ions'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  openingFrame:Object.freeze({width:5.9,height:5.7,fov:21,up:Object.freeze([0,1,0])})}),
 studioInfo:Object.freeze({system:'Electrolytes',subtitle:'Ca²⁺ · Charge +2',
  description:'Inspect a single calcium ion, Ca²⁺. The sphere represents one free ion, separate from the albumin model.',
  view:'Read the superscript 2+ as the charge of one calcium ion.',
  sources:Object.freeze([{"label": "RCSB PDB · Calcium ion (CA)", "href": "https://www.rcsb.org/ligand/CA"}, {"label": "NIST · Calcium", "href": "https://physics.nist.gov/PhysRefData/Handbook/Tables/calciumtable1.htm"}])}),
});

const insulinSHA256 = '596f09c0bcc68557a5299d7f7867faaeac85f9111456819c4b41aab0bd66b142';
const insulin4f1g = Object.freeze({
 id:'insulin-4f1g', label:'Human insulin · 4F1G',
 sourceSHA256:insulinSHA256, bytes:21322944, byteBudget:21322944,
 deliveryURL:'/studio/anatomy/nas/insulin-4f1g-596f09c0bcc68557.glb',
 thumbnailURL:'/studio/anatomy/library-thumbnails/insulin-4f1g-f489ee888c1a4eaf.webp',
 structures:Object.freeze([{id:'insulin-4f1g',label:'Insulin'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 taxonomy:Object.freeze({collection:'cells-tissues', biologicalGroups:Object.freeze(['human']),
  systems:Object.freeze([]), scale:'molecular', subcollection:'Hormones'}),
 viewProfile:Object.freeze({openingDirection:Object.freeze([0,0,1]),stillFallback:true,
  molecularViews:Object.freeze({equivalent:true,sourceSHA256:insulinSHA256,initial:'ball-stick',
   layers:Object.freeze({ribbon:'Ribbon','ball-stick':'Ball_&_Stick',surface:'Surface','space-filling':'Space-filling'})})}),
 studioInfo:Object.freeze({system:'Hormones',subtitle:'Human insulin · PDB 4F1G',
  description:'Compare four views of the same insulin molecule. Teal marks chain A and violet marks chain B. Gold highlights the sulfur atoms in three disulfide bonds.',
  view:'Follow the two chains in Ribbon, then switch to Ball & Stick to see how the atoms connect.',
  sources:Object.freeze([{label:'Protein Data Bank · 4F1G',href:'https://www.rcsb.org/structure/4F1G'}])}),
});

const smallSpottedCatshark = Object.freeze({
 id:'small-spotted-catshark', label:'Small-spotted catshark',
 sourceSHA256:'61743924f55ab618061c70a462492d27dee82edd4738effd22ecb6394c9af72f', bytes:4476476, byteBudget:4476476,
 deliveryURL:'/studio/anatomy/nas/small-spotted-catshark-61743924f55ab618.glb',
 thumbnailURL:'/studio/anatomy/library-thumbnails/small-spotted-catshark-d8dfb6aad7c8bd78.webp',
 structures:Object.freeze([{id:'small-spotted-catshark',label:'Small-spotted catshark'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 viewProfile:Object.freeze({openingDirection:Object.freeze([-0.42,0.335,1]),openingFrame:Object.freeze({width:7.25,height:3.65}),stillFallback:true}),
 taxonomy:Object.freeze({collection:'comparative-anatomy', taxon:'Scyliorhinus canicula', biologicalGroups:Object.freeze(['animal']),
  scale:'macroscopic', systems:Object.freeze([]), subcollection:'Catsharks'}),
 studioInfo:Object.freeze({system:'Catsharks',subtitle:'Scyliorhinus canicula',
  description:'This educational reconstruction shows the blunt snout, finely spotted flanks and two dorsal fins set far back along the body.',
  view:'Educational reconstruction'}),
});

const blueDasher = Object.freeze({
 id:'blue-dasher', label:'Blue Dasher Dragonfly',
 sourceSHA256:'2a07bcb23a53f1307380b5cc56a8ca3b58f9dc2def1e529a1a4300a25b526353', bytes:81572728, byteBudget:81572728,
 deliveryURL:'/studio/anatomy/nas/blue-dasher-2a07bcb23a53f130.glb',
 structures:Object.freeze([{id:'blue-dasher',label:'Blue Dasher Dragonfly'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 lighting: "neutral-insect",
 taxonomy:Object.freeze({collection:'comparative-anatomy', taxon:'Pachydiplax longipennis', biologicalGroups:Object.freeze(['animal']),
  scale:'whole-organism', systems:Object.freeze([]), subcollection:'Insects'}),
 studioInfo:Object.freeze({subtitle:'Pachydiplax longipennis',
  description:'An illustrative reconstruction of an adult male blue dasher, with a powder-blue abdomen, green compound eyes, and four finely veined wings.',
  view:'Illustrative model, not a scan'}),
});

const saturn = Object.freeze({
 id:'saturn', label:'Saturn',
 sourceSHA256:'79098764d4c9cb717c4f95b269df38ac6621704d1f9d56b9339697a7e10d235f', bytes:3722572, byteBudget:3722572,
 deliveryURL:'/studio/anatomy/nas/saturn-79098764d4c9cb71.glb',
 structures:Object.freeze([{id:'saturn', label:'Saturn'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 lighting:'saturn-sunlight',
 taxonomy:Object.freeze({collection:'astronomy', biologicalGroups:Object.freeze([]),
  systems:Object.freeze(['Solar system']), scale:'planetary', subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system', subtitle:'Ringed planet',
  description:'Saturn’s pale cloud bands, icy rings, and the bright trail of its 2010–11 northern storm.',
  view:'Illustrative planetary reconstruction'}),
});


const uranus = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/uranus/b9567a8310db666fa7651be1dd2e69b7b6fbcd46dae0517d6769c17ff9848543/poster.jpg',
 id:'uranus', label:'Uranus', sourceSHA256:'e62470aa4fbb9bd4fec511dc1f685f7f4cf8773d929d23375f12f81cb3084157', bytes:11716380, byteBudget:11716380,
 deliveryURL:'/studio/anatomy/nas/uranus-e62470aa4fbb9bd4.glb', structures:Object.freeze([{id:'uranus',label:'Uranus'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([0.0, -12.271822929382324, 6.738126754760742]),
  naturalSunPosition:Object.freeze([-0.5438617467880249, -0.4965094327926636, 0.6765298843383789]),
  openingFrame:Object.freeze({width:2.49,height:1.40,fov:16,up:Object.freeze([0.5591928958892822, 0.3990114629268646, 0.7267002463340759])}),
  minDistance:3.6, maxDistance:26,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'The ice giant tipped on its side',
  description:'Uranus has a blue-green atmosphere, 13 faint rings, and a 97.77° axial tilt. Rotate the model to see how its narrow rings line up with the tilted equator.',
  view:'Ring positions follow measurements; some narrow bands are widened to stay visible. Atmospheric color is illustrative, not calibrated true color.',
  sources:Object.freeze([
   Object.freeze({label:'NASA · Uranus facts and axial tilt',href:'https://science.nasa.gov/uranus/facts/'}),
   Object.freeze({label:'NASA PDS Ring-Moon Systems Node · Voyager ring profiles',href:'https://pds-rings.seti.org/voyager/pps/profiles.html'}),
   Object.freeze({label:'Hubble OPAL · Atmospheric maps',href:'https://stdatu.stsci.edu/hlsp/opal'}),
  ]),
 }),
});

const neptune = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/neptune/355926298a7cc9c7adf7f3f93cd1f548c801d625c4104bc239fdcc1f3c731085/poster.jpg',
 id:'neptune', label:'Neptune', sourceSHA256:'4af2f68c85c12b6f0e7f9600288a6f19a1eadc880284b692764dfe283f7a4abe', bytes:26864196, byteBudget:26864196,
 deliveryURL:'/studio/anatomy/nas/neptune-4af2f68c85c12b6f.glb', structures:Object.freeze([{id:'neptune',label:'Neptune'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([0.0,-4.800000190734863,14.0]),
  naturalSunPosition:Object.freeze([0.5665682554244995,0.3216955363750458,0.758625328540802]),
  openingFrame:Object.freeze({width:3.26,height:1.834,fov:16,up:Object.freeze([0.0,0.9459457993507385,0.32432472705841064])}),
  minDistance:3.3, maxDistance:28,
  spinTarget:'neptune-cloud-turntable', targetSpinAxis:Object.freeze([0,1,0]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'The ice giant as Voyager 2 saw it',
  description:'A reconstruction of Neptune during Voyager 2’s 1989 flyby, showing the Great Dark Spot, bright methane-ice clouds, and five faint rings. Neptune’s spin axis is tilted 28.32° from the normal to its orbit.',
  view:'Historical atmosphere, not present-day weather. Fine cloud texture and ring brightness are illustrative; some narrow rings are widened for visibility.',
  sources:Object.freeze([
   Object.freeze({label:'NASA · Voyager views of Neptune’s Great Dark Spot',href:'https://science.nasa.gov/photojournal/neptune-through-a-clear-filter/'}),
   Object.freeze({label:'NASA Planetary Data System · Measured Neptune ring dimensions',href:'https://pds-rings.seti.org/neptune/neptune_rings_table.html'}),
   Object.freeze({label:'NASA · Neptune axial tilt',href:'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html'}),
  ]),
 }),
});

const moon = Object.freeze({
 id:'moon', label:'Moon', sourceSHA256:'4f3ad516a97e2121133e88dab76ac0a5f88ed4590dd581e423deee1190b1804e', bytes:9519292, byteBudget:9519292,
 deliveryURL:'/studio/anatomy/nas/moon-4f3ad516a97e2121.glb', structures:Object.freeze([{id:'moon',label:'Moon'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true, lighting:'planet-sunlight',
 taxonomy:Object.freeze({collection:'astronomy', biologicalGroups:Object.freeze([]),
  systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:'Earth’s natural satellite',
  description:'The Moon’s cratered highlands and dark maria, reconstructed from Lunar Reconnaissance Orbiter color imagery and laser-altimeter elevation data.',
  view:'Visualization-grade surface; relative relief at 1×',
  source:Object.freeze({label:'NASA Scientific Visualization Studio · CGI Moon Kit',href:'https://svs.gsfc.nasa.gov/4720/'})}),
});

const jupiter = Object.freeze({
 id:'jupiter', label:'Jupiter', sourceSHA256:'221f14094936f90322ebf25cf7dc1548a735c1718da13c084fc87ae0655fbbcf', bytes:3230968, byteBudget:3230968,
 deliveryURL:'/studio/anatomy/nas/jupiter-221f14094936f903.glb', structures:Object.freeze([{id:'jupiter',label:'Jupiter'}]),
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true, lighting:'jupiter-sunlight',
 viewProfile:Object.freeze({openingDirection:Object.freeze([6,.54,0])}),
 taxonomy:Object.freeze({collection:'astronomy', biologicalGroups:Object.freeze([]),
  systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:'Gas giant',
  description:'Jupiter’s cloud belts and Great Red Spot, with a 3.13° axial tilt. The colors and storm textures are illustrative, inspired by Juno imagery rather than mapped from NASA data.',
  view:'Illustrative atmosphere',
  source:Object.freeze({label:'NASA Jupiter Fact Sheet · Axial tilt',href:'https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html'})}),
});

const earth = Object.freeze({
 id:'earth', label:'Earth', sourceSHA256:'d1e0541535f910b1142e2de4386288f3f5640d4bb4287521e42ec03798d79ca0', bytes:13313152, byteBudget:13313152,
 deliveryURL:'/studio/anatomy/nas/earth-d1e0541535f910b1.glb', structures:Object.freeze([{id:'earth',label:'Earth'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'earth-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, openingDirection:Object.freeze([1.31511344,1.34970633,5.69638214]),
  earthLayers:Object.freeze({
   cities:Object.freeze({url:'https://d2jscton1nmbq9.cloudfront.net/models/earth/34915d8764dcf444d2764efb289df127b716bca8f5b69278fbdbf694e3166bac/city-lights.png',local:'/studio/anatomy/nas/earth-cities-34915d8764dcf444.png',sha:'34915d8764dcf444d2764efb289df127b716bca8f5b69278fbdbf694e3166bac',bytes:85844,type:'image/png'}),
   clouds:Object.freeze({url:'https://d2jscton1nmbq9.cloudfront.net/models/earth/daddaad84d7a33bbbc86cdda3f591099f57cee8607b7bcf3b67eb7e4f7a1c793/clouds.jpg',local:'/studio/anatomy/nas/earth-clouds-daddaad84d7a33bb.jpg',sha:'daddaad84d7a33bbbc86cdda3f591099f57cee8607b7bcf3b67eb7e4f7a1c793',bytes:829367,type:'image/jpeg'}),
  }),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:'Our home planet',
  description:'Earth’s continents, clouds, and city lights. The surface and lights draw on NASA imagery; terrain uses NOAA’s ETOPO data.',
  view:'Earth-observation imagery with representative sunlight, not a live view',
  source:Object.freeze({label:'NASA Earth Observatory · Blue Marble',href:'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/'})}),
});

const mars = Object.freeze({
 id:'mars', label:'Mars', sourceSHA256:'37e154b20d44b7312109d215645f24c312340d7807e19c6b08de4b933efb4bf9', bytes:8933984, byteBudget:8933984,
 deliveryURL:'/studio/anatomy/nas/mars-37e154b20d44b731.glb', structures:Object.freeze([{id:'mars',label:'Mars'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true,
  // Approved hemisphere, with the Sun across Tharsis and Valles Marineris.
  openingDirection:Object.freeze([-1.23532985,.83503861,5.81177001]),
  naturalSunPosition:Object.freeze([-3.33457125,1.95340893,4.58964358]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:'Rocky planet',
  description:'Mars’s Tharsis volcanoes and Valles Marineris, shown with measured MOLA relief and color from the colorized Viking orbital mosaic.',
  view:'Relative topography at 1×; color graded for visualization',
  sources:Object.freeze([
   Object.freeze({label:'NASA Planetary Data System · MOLA elevation',href:'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html'}),
   Object.freeze({label:'USGS Astrogeology · Viking color mosaic',href:'https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m'}),
  ])}),
});

const bennu = Object.freeze({
 id:'bennu', label:'Bennu', sourceSHA256:'729956f4890a2d21a7b3c7e08b3c400dc03222c0f1b18e12af87818b93faa18e', bytes:7517904, byteBudget:7517904,
 deliveryURL:'/studio/anatomy/nas/bennu-729956f4890a2d21.glb', structures:Object.freeze([{id:'bennu',label:'Bennu'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({highDetail:true,openingDirection:Object.freeze([0.3926519533, 0.2029679392, 0.8970108468]),naturalSunPosition:Object.freeze([-0.4564823562, 0.6082359122, 0.6493634834])}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Asteroid'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:"Near-Earth asteroid",
  description:"Bennu’s boulder-covered surface and equatorial ridge, reconstructed from OSIRIS-REx measurements.",
  view:"Measured 3D terrain and grayscale imagery; not calibrated reflectance",
  sources:Object.freeze([
   Object.freeze({label:"NASA Scientific Visualization Studio · OSIRIS-REx shape and maps",href:"https://svs.gsfc.nasa.gov/5069/"}),
  ])}),
});

const ceres = Object.freeze({
 id:'ceres', label:'Ceres', sourceSHA256:'cfffadc0c8947c7bcf2905616b20a8e3d812c8121329d132438af20db7f3981e', bytes:5069084, byteBudget:5069084,
 deliveryURL:'/studio/anatomy/nas/ceres-cfffadc0c8947c7b.glb', structures:Object.freeze([{id:'ceres',label:'Ceres'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({highDetail:true,openingDirection:Object.freeze([0.077859139, 0.292371705, 0.953129971]),naturalSunPosition:Object.freeze([-0.618478211, 0.669130606, 0.412005987])}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Dwarf planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:"Dwarf planet",
  description:"Ceres’s craters and the bright deposits in Occator, shown with measured Dawn terrain and grayscale imagery.",
  view:"Relief at 1×; unsampled imagery is neutral, and brightness is not calibrated reflectance",
  sources:Object.freeze([
   Object.freeze({label:"USGS Astrogeology · Dawn terrain model",href:"https://astrogeology.usgs.gov/search/map/ceres_dawn_fc2_hamo_global_dtm_137m"}),
   Object.freeze({label:"German Aerospace Center (DLR) · Dawn image mosaic",href:"https://dawngis.dlr.de/data/Ceres/mosaic_ceres.php"}),
  ])}),
});

const mercury = Object.freeze({
 id:'mercury', label:'Mercury', sourceSHA256:'01b1d3477320ad712429979197838d30cab0e992bb873bf81bae7cc7633c13fe', bytes:6158408, byteBudget:6158408,
 deliveryURL:'/studio/anatomy/nas/mercury-01b1d3477320ad71.glb', structures:Object.freeze([{id:'mercury',label:'Mercury'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({highDetail:true,openingDirection:Object.freeze([-0.8593653137, 0.3583679495, -0.3647789336]),naturalSunPosition:Object.freeze([-0.5735764364, 0.0, -0.8191520443])}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:"Rocky planet",
  description:"Mercury’s impact craters and ancient plains, reconstructed from MESSENGER terrain and imaging data.",
  view:"Measured relief at 1×; restrained narrowband color, not calibrated natural color",
  sources:Object.freeze([
   Object.freeze({label:"USGS Astrogeology · MESSENGER elevation model",href:"https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m"}),
   Object.freeze({label:"USGS Astrogeology · MESSENGER color mosaic",href:"https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_basemap_md3_color_global_mosaic_665m"}),
  ])}),
});

const venus = Object.freeze({
 id:'venus', label:'Venus', sourceSHA256:'f4f3b38e11b9b73e2a876dd68ca244ff36c14e056e3912c73276793afe74d816', bytes:2810988, byteBudget:2810988,
 deliveryURL:'/studio/anatomy/nas/venus-f4f3b38e11b9b73e.glb', structures:Object.freeze([{id:'venus',label:'Venus'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, openingDirection:Object.freeze([0,.25,6]), naturalSunPosition:Object.freeze([-5,2.2,2.4]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Planet'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:'Cloud-covered rocky planet',
  description:'Venus is wrapped in clouds of sulfuric acid above a dense carbon dioxide atmosphere. Its 177.36° axial tilt corresponds to a nearly upright appearance and a backward spin.',
  view:'Visible-light cloud tops. Not a measured surface map. Rotation shown sped up.',
  source:Object.freeze({label:'NASA Venus Fact Sheet · Axial tilt and rotation',href:'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html'})}),
});

const io = Object.freeze({
 id:'io', label:'Io', sourceSHA256:'60c6a2f8cc46bb4bf92e456a4c895c8db32d43949175698864c1a60768bffed4', bytes:5881532, byteBudget:5881532,
 deliveryURL:'/studio/anatomy/nas/io-60c6a2f8cc46bb4b.glb', structures:Object.freeze([{id:'io',label:'Io'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true,
  openingDirection:Object.freeze([-.4367029965,-.0871557444,-.8953738809]),
  naturalSunPosition:Object.freeze([.0909678191,.3390478790,-.9363607764]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Jupiter’s volcanic moon',
  description:'The opening view centers near Pele, a volcano surrounded by a broad red deposit. Io keeps the same face toward Jupiter as it turns once every 1.769 Earth days.',
  view:'A smooth globe mapped from the USGS Galileo and Voyager mosaic at a nominal 1 km grid. The imagery uses interpretive color and shows reflected light. Rotation is sped up for viewing.',
  sources:Object.freeze([
   Object.freeze({label:'USGS Astrogeology · Io Galileo and Voyager color mosaic',href:'https://astrogeology.usgs.gov/search/map/io_galileo_ssi_voyager_color_merged_global_mosaic_1km'}),
   Object.freeze({label:'NASA · Io orbit and rotation',href:'https://science.nasa.gov/jupiter/jupiter-moons/io/facts/'}),
  ]),
 }),
});

const europa = Object.freeze({
 id:'europa', label:'Europa', sourceSHA256:'fdbd6ec65371cc2d62765321df22e919209ede2e6f7a72681f347d18d1e111d0', bytes:12274756, byteBudget:12274756,
 deliveryURL:'/studio/anatomy/nas/europa-fdbd6ec65371cc2d6.glb', structures:Object.freeze([{id:'europa',label:'Europa'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true,
  openingDirection:Object.freeze([-0.98987287,0.14090088,0.01728256]),
  naturalSunPosition:Object.freeze([-0.78207713,0.48149300,-0.39562598]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Jupiter’s icy moon',
  description:'Europa’s fractured ice is mapped from Galileo and Voyager imagery. Europa rotates once per orbit around Jupiter, about every 3.551 Earth days.',
  view:'The 500 m mosaic draws on imagery of varying resolution. Color is interpretive. The model shows a smooth globe and speeds up rotation for viewing.',
  sources:Object.freeze([
   Object.freeze({label:'USGS Astrogeology · Europa Galileo and Voyager mosaic',href:'https://astrogeology.usgs.gov/search/map/europa_voyager_galileo_ssi_global_mosaic_500m'}),
   Object.freeze({label:'NASA · Europa rotation and orbit',href:'https://solarsystem.nasa.gov/moons/jupiter-moons/europa/in-depth.amp'}),
  ]),
 }),
});

const ganymede = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/ganymede/4f66432a66cc25596b7e0318c0e257b345ec71baa9b7aa57a0a0ed42860b3820/poster.jpg',
 id:'ganymede', label:'Ganymede', sourceSHA256:'a4b0496fa5785a16b0bf0c80f904f1a3e43713562c1f9c055889848a34ca359b', bytes:13285672, byteBudget:13285672,
 deliveryURL:'/studio/anatomy/nas/ganymede-a4b0496fa5785a16.glb', structures:Object.freeze([{id:'ganymede',label:'Ganymede'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([-5.7297697067,1.2474701405,-1.2702593803]),
  naturalSunPosition:Object.freeze([-0.4852279127,0.4575136602,-0.7451407909]),
  openingFrame:Object.freeze({width:7.733,height:4.3498125,fov:16,up:Object.freeze([0.2029832602,0.9781473875,0.0450003147])}),
  minDistance:3.3, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Jupiter'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Jupiter’s largest moon',
  description:'Cratered dark terrain and brighter grooved ice cover Ganymede. It rotates once per orbit around Jupiter, about every 7.15 Earth days.',
  view:'The globe combines Galileo and Voyager mapping with JunoCam detail from the 2021 flyby. Image coverage and sharpness vary. Color is approximate, and this is not an elevation map.',
  sources:Object.freeze([
   Object.freeze({label:'USGS · Galileo and Voyager global color mosaic',href:'https://astrogeology.usgs.gov/search/map/ganymede_voyager_galileo_ssi_color_global_mosaic_1_4km'}),
   Object.freeze({label:'NASA/JPL-Caltech/SwRI/MSSS · JunoCam close-up',href:'https://www.jpl.nasa.gov/images/pia24681-junos-ganymede-close-up/'}),
   Object.freeze({label:'NASA · Ganymede facts and synchronous rotation',href:'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/'}),
  ]),
 }),
});

const titan = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/titan/65990a841cf6c2ce1b08d0f03c02ddaa9c03781b6dc9e3f3a262a8d5fa500885/poster.jpg',
 id:'titan', label:'Titan', sourceSHA256:'2ac01d9c688bfc462c15ba3c372f4a1153751c99b46fe414f6df8ffe4e15fa49', bytes:4132592, byteBudget:4132592,
 deliveryURL:'/studio/anatomy/nas/titan-2ac01d9c688bfc46.glb', structures:Object.freeze([{id:'titan',label:'Titan'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([-0.976704478263855,5.196152210235596,2.8365557193756104]),
  naturalSunPosition:Object.freeze([-0.42727217078208923,0.8895783424377441,-0.1615205705165863]),
  openingFrame:Object.freeze({width:7.258000,height:4.082625,fov:16,up:Object.freeze([0.28195029497146606,0.5,-0.8188430666923523])}),
  minDistance:3.9, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Saturn'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Beneath the Haze · Cassini infrared and radar',
  description:'Cassini’s infrared and radar observations reveal the surface beneath Titan’s orange haze. The opening view looks over the north polar seas, including Kraken Mare and Ligeia Mare, which contain liquid methane and ethane.',
  view:'False-color surface view, not what the eye sees through Titan’s atmosphere. Infrared and radar coverage vary. Color distinguishes mapped features; it does not show elevation or water depth. Titan turns once per orbit around Saturn, about every 15.95 Earth days.',
  sources:Object.freeze([
   Object.freeze({label:'USGS/NASA · Cassini ISS 938 nm infrared mosaic',href:'https://doi.org/10.5066/P14FAEKS'}),
   Object.freeze({label:'NASA/JPL-Caltech/ASI/USGS · Cassini north polar radar map',href:'https://science.nasa.gov/resource/titans-north-annotated-with-text/'}),
   Object.freeze({label:'NASA · Titan’s atmosphere, rotation and seas',href:'https://science.nasa.gov/saturn/moons/titan/facts/'}),
  ]),
 }),
});

const callisto = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/callisto/f2d15ed27f53539a14a77e6cbd548b3c84ffbff8d068d918449a479368073f08/poster.jpg',
 id:'callisto', label:'Callisto', sourceSHA256:'09c980be3a6ece036964decd37127023ffced04daa208894cdf003cdac608442', bytes:12678316, byteBudget:12678316,
 deliveryURL:'/studio/anatomy/nas/callisto-09c980be3a6ece03.glb', structures:Object.freeze([{id:'callisto',label:'Callisto'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([-1.9507317543029785,0.3140157461166382,-5.665336608886719]),
  naturalSunPosition:Object.freeze([0.2777426540851593,0.43837106227874756,-0.8548038005828857]),
  openingFrame:Object.freeze({width:7.847000,height:4.413938,fov:16,up:Object.freeze([0.01703883707523346,0.998629629611969,0.04948452115058899])}),
  minDistance:4.75, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Jupiter'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Valhalla and Callisto’s cratered surface',
  description:'Callisto’s dark, heavily cratered surface opens on Valhalla, a bright impact basin surrounded by concentric rings. This icy moon turns once per orbit around Jupiter, about every 16.69 Earth days.',
  view:'The map uses Voyager and Galileo imagery. The matte brown-gray color is approximate, and image sharpness varies by spacecraft coverage. Brightness is not elevation; the globe does not depict measured terrain heights.',
  sources:Object.freeze([
   Object.freeze({label:'USGS · Galileo and Voyager global mosaic',href:'https://astrogeology.usgs.gov/search/map/callisto_galileo_voyager_global_mosaic_1km'}),
   Object.freeze({label:'NASA · Voyager image of the Valhalla basin',href:'https://science.nasa.gov/resource/callisto-mosaic/'}),
   Object.freeze({label:'NASA · Galileo color reference',href:'https://science.nasa.gov/photojournal/global-color-variations-on-callisto/'}),
   Object.freeze({label:'NASA · Callisto’s orbit and rotation',href:'https://science.nasa.gov/jupiter/jupiter-moons/callisto/facts/'}),
  ]),

 }),
});

const charon = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/charon/951dfd992052de3bd408dea4488e4fbbb7684b51f1e711cd9879eba90d422e49/poster.jpg',
 id:'charon', label:'Charon', sourceSHA256:'b6e0c47fd8149eaf5a4edb27250ec7080190e2336062d2c97cd35ccc87337f67', bytes:23682564, byteBudget:23682564,
 deliveryURL:'/studio/anatomy/nas/charon-b6e0c47fd8149eaf.glb', structures:Object.freeze([{id:'charon',label:'Charon'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([-0.794819712638855,0.5735764503479004,-0.19817082583904266]),
  naturalSunPosition:Object.freeze([-0.5435018539428711,0.6691305637359619,-0.5068235993385315]),
  openingFrame:Object.freeze({width:7.790000,height:4.381875,fov:16,up:Object.freeze([0.5495669841766357,0.8188326358795166,0.16579872369766235])}),
  minDistance:4.850000, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Pluto'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Pluto’s moon, mapped by New Horizons',
  description:'New Horizons photographed Charon’s cratered ice, its dark reddish northern region and the canyon system that includes Serenity Chasma. Charon and Pluto always present the same faces to each other, rotating once every 6.387 Earth days.',
  view:'About 74% of Charon’s surface area has imagery in this mosaic and about 44% has measured elevation. Elevations are shown at actual scale relative to a 606 km radius; unmeasured regions use that smooth sphere as a placeholder, not a claim that the terrain is flat. Heights taper into the datum at the data boundary. Color is approximate.',
  sources:Object.freeze([
   Object.freeze({label:'USGS · New Horizons LORRI/MVIC elevation map',href:'https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_dem_300m'}),
   Object.freeze({label:'USGS · New Horizons LORRI/MVIC imagery',href:'https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_mosaic_300m'}),
   Object.freeze({label:'NASA · Charon and mutual tidal locking',href:'https://science.nasa.gov/dwarf-planets/pluto/moons/charon/'}),
  ]),

 }),
});

const enceladus = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/enceladus/e971fda75c607fe72f65ed1897408c0b13a97850b2eb0fcf068e18c5fe0702c0/poster.jpg',
 id:'enceladus', label:'Enceladus', sourceSHA256:'ad3283c7df8212da8d8cd4bb2ed45b4a81525c14d252f92fa5b217822c172b0c', bytes:21127044, byteBudget:21127044,
 deliveryURL:'/studio/anatomy/nas/enceladus-ad3283c7df8212da.glb', structures:Object.freeze([{id:'enceladus',label:'Enceladus'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([0.6465383172035217,-0.6946583986282349,0.31533780694007874]),
  naturalSunPosition:Object.freeze([0.08766494691371918,-0.5446391105651855,0.8340762853622437]),
  openingFrame:Object.freeze({width:8.075000,height:4.542187,fov:16,up:Object.freeze([0.6852445602416992,0.7104835510253906,0.16016647219657898])}),
  minDistance:4.200000, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Saturn'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Saturn’s ice moon, mapped by Cassini',
  description:'Four long fractures known as tiger stripes cut across the south polar terrain. Cassini observed jets escaping from this region, above a global ocean beneath the ice. Enceladus keeps the same face toward Saturn, rotating once every 1.37 Earth days.',
  view:'Cassini surface images are mapped on a 100 m grid, and the elevation model uses a 200 m grid. Actual resolving power varies with Cassini coverage. The relief is shown at natural scale without exaggeration; the plumes are not depicted.',
  sources:Object.freeze([
   Object.freeze({label:'USGS · Cassini elevation model',href:'https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-dem-200m-schenk'}),
   Object.freeze({label:'USGS · Cassini global mosaic',href:'https://astrogeology.usgs.gov/search/map/enceladus-cassini-global-mosaic-100m-schenk'}),
   Object.freeze({label:'NASA · South polar fractures',href:'https://science.nasa.gov/resource/a-tectonic-feast/'}),
  ]),

 }),
});

const triton = Object.freeze({
 thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/triton/ef032460e736caa939444227776d1815e12a8f68046e041481e53af2368820d6/poster.jpg',
 id:'triton', label:'Triton', sourceSHA256:'12c68e5e25d49982a7b2f0edddabfafef94e2275aa110102b1db45886f2cae51', bytes:10721192, byteBudget:10721192,
 deliveryURL:'/studio/anatomy/nas/triton-12c68e5e25d49982.glb', structures:Object.freeze([{id:'triton',label:'Triton'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true, stillFallback:true,
  openingDirection:Object.freeze([-0.9154622554779053,-0.3907311260700226,-0.09621895849704742]),
  naturalSunPosition:Object.freeze([-0.6000939011573792,-0.3583678901195526,-0.7151641249656677]),
  openingFrame:Object.freeze({width:7.790000,height:4.381875,fov:16,up:Object.freeze([-0.38859057426452637,0.9205049276351929,-0.04084235429763794])}),
  minDistance:4.700000, maxDistance:38,
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Natural satellite',parentPlanet:'Neptune'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Neptune’s largest moon, mapped by Voyager 2',
  description:'Voyager 2 photographed Triton’s bright southern frost and an unusual pitted landscape called cantaloupe terrain. Triton keeps the same face toward Neptune while orbiting opposite Neptune’s spin, once every 5.88 Earth days.',
  view:'Voyager images cover about 67% of Triton’s surface in this edition and are mapped on a 600 m grid. Dark unobserved areas are placeholders, not mapped terrain. The color is an approximate natural-color interpretation, and the sphere does not represent measured relief.',
  sources:Object.freeze([
   Object.freeze({label:'NASA · Triton and its retrograde orbit',href:'https://science.nasa.gov/neptune/moons/triton/'}),
   Object.freeze({label:'USGS · Voyager 2 color mosaic',href:'https://astrogeology.usgs.gov/search/map/triton_voyager_2_global_color_mosaic_600m'}),
   Object.freeze({label:'NASA · Voyager imagery',href:'https://science.nasa.gov/resource/map-of-triton/'}),
  ]),

 }),
});

const pluto = Object.freeze({
 id:'pluto', label:'Pluto', sourceSHA256:'83c1f4ff6656eb63827bfa3912c1f10893dde12d33e1c55601f2e3b39ae7dfd8', bytes:4857320, byteBudget:4857320,
 deliveryURL:'/studio/anatomy/nas/pluto-83c1f4ff6656eb63.glb', structures:Object.freeze([{id:'pluto',label:'Pluto'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({
  highDetail:true,
  openingDirection:Object.freeze([0.81698054,0.52175289,-0.24559470]),
  naturalSunPosition:Object.freeze([0.83750892,-0.05248150,-0.54389763]),
 }),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Dwarf planet'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Kuiper Belt dwarf planet',
  description:'New Horizons mapped Pluto’s varied terrain, including the bright ice plain Sputnik Planitia. Pluto spins retrograde on an axis tilted 119.51° relative to its orbit.',
  view:'Measured relief covers about 42% of the surface. Areas without data are shown in neutral tones. Rotation is sped up for viewing.',
  sources:Object.freeze([
   Object.freeze({label:'NASA, Johns Hopkins APL and SwRI · New Horizons color map',href:'https://science.nasa.gov/photojournal/pluto-color-map/'}),
   Object.freeze({label:'USGS Astrogeology · New Horizons stereo elevation data',href:'https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_dem_300m'}),
   Object.freeze({label:'NASA Pluto Fact Sheet · Axial tilt and rotation',href:'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html'}),
  ]),
 }),
});

const vesta = Object.freeze({
 id:'vesta', label:'Vesta', sourceSHA256:'a625041c617bab580a615060560cd8beac05655cffac2b144d77912c4ea8c8c3', bytes:5898632, byteBudget:5898632,
 deliveryURL:'/studio/anatomy/nas/vesta-a625041c617bab58.glb', structures:Object.freeze([{id:'vesta',label:'Vesta'}]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,lighting:'planet-sunlight',
 viewProfile:Object.freeze({highDetail:true,openingDirection:Object.freeze([-0.053658, -0.788011, -0.613319]),naturalSunPosition:Object.freeze([0.565402, -0.559193, -0.60632])}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Asteroid'}),
 studioInfo:Object.freeze({system:'Solar system',subtitle:"Main belt asteroid",
  description:"Vesta’s rugged surface and the enormous Rheasilvia impact basin, reconstructed from Dawn mission data.",
  view:"Measured relief at 1×, with interpolated polar gaps and grayscale reflectance",
  sources:Object.freeze([
   Object.freeze({label:"USGS Astrogeology · Dawn terrain model",href:"https://astrogeology.usgs.gov/search/map/vesta_dawn_fc_hamo_global_dtm_93m"}),
   Object.freeze({label:"German Aerospace Center (DLR) · Dawn image mosaic",href:"https://dawngis.dlr.de/data/Vesta/mosaic_vesta.php"}),
  ])}),
});

const milkyWay = Object.freeze({
 id:'milky-way', label:'Milky Way', thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/milky-way/72481f418bf49a0c077d0f21409ed9e78c15c72ef394bc4fbf51c4297b5e56e3/poster.jpg', sourceSHA256:'be4f766fd7f0aa22b11ef52ab5bcc0c635a33de47f8df27d8963adb45d5960d5', bytes:48206684, byteBudget:48206684,
 deliveryURL:'/studio/anatomy/nas/milky-way-be4f766fd7f0aa22.glb', structures:Object.freeze([]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 viewProfile:Object.freeze({volumetricGalaxy:true,openingDirection:Object.freeze([-.0439,.5446,.8375])}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Milky Way']),scale:'galactic',subcollection:'Galaxy'}),
 studioInfo:Object.freeze({
  system:'Milky Way',subtitle:'Our barred spiral galaxy',
  description:'Orbit the Milky Way to see past the bright central bar into the spiral arms. Viewed edge-on, dust in the thin disk blocks light from the stars behind it.',
  view:'An exterior reconstruction informed by astronomical surveys, not a photograph or an exact map of individual stars. The distribution of stars and dust is schematic, especially on the far side of the Galaxy.',
  sources:Object.freeze([
   Object.freeze({label:'ESA Gaia · The Milky Way and its neighbours, face-on',href:'https://www.esa.int/media/about-us/directorates/science/gaia/the-milky-way-galaxy-and-its-neighbours-face-on'}),
   Object.freeze({label:'Reid et al. · Trigonometric parallaxes and Milky Way structure',href:'https://arxiv.org/abs/1910.03357'}),
   Object.freeze({label:'Jurić et al. · The Milky Way’s stellar density distribution',href:'https://arxiv.org/abs/astro-ph/0510520'}),
  ]),
 }),
});


const sagittarius = Object.freeze({
 id:'sagittarius-a', label:'Sagittarius A*', thumbnailURL:'https://d2jscton1nmbq9.cloudfront.net/models/sagittarius-a/800d1ba15a8e9aecc575909e3212809d40e8d9a017baa895e8d04c513cfd81ff/poster.jpg',
 sourceSHA256:'598c9041fa4e2a7c79691f9e4a6e31cbad1a5ca1d11f5626339e24cda16d4f70', bytes:17826192, byteBudget:17826192,
 deliveryURL:'/studio/anatomy/nas/sagittarius-a-598c9041fa4e2a7c.glb', structures:Object.freeze([]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}), preserveMaterials:true,
 viewProfile:Object.freeze({blackHoleLensing:true}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Milky Way']),scale:'stellar',subcollection:'Black hole'}),
 studioInfo:Object.freeze({
  system:'Milky Way',subtitle:'The black hole at our galaxy’s center',
  description:'Orbit to see gravity bend the light from hot gas. From some angles, light from behind the black hole bends into view above and below its dark shadow.',
  view:'A non-spinning light-bending simulation, not a true-color photograph. The gas colors and filaments are illustrative. The Event Horizon Telescope measured a radio emission ring about 52 microarcseconds across, not the event horizon. The nearby stars used to measure the black hole’s mass orbit on a much larger scale.',
  sources:Object.freeze([
   Object.freeze({label:'Event Horizon Telescope · Sagittarius A* ring diameter and variability',href:'https://eventhorizontelescope.org/publications/first-sagittarius-event-horizon-telescope-results-iv-variability-morphology-and'}),
   Object.freeze({label:'ESO GRAVITY · Stellar orbits and the black hole’s mass',href:'https://www.eso.org/public/news/eso2119/'}),
  ]),
 }),
});

// Approved illustrative volume and kernel; this entry is not measured Tempel 1.
const activeComet=Object.freeze({
 id:'active-comet',label:'Active Comet',thumbnailURL:ACTIVE_COMET_POSTER.url,
 sourceSHA256:ACTIVE_COMET_NUCLEUS.sha,bytes:ACTIVE_COMET_NUCLEUS.bytes,byteBudget:ACTIVE_COMET_NUCLEUS.bytes,
 deliveryURL:ACTIVE_COMET_MODEL_PATH,structures:Object.freeze([]),
 deliveryScope:'nas-public-website',deliveryApproved:true,publicationApproved:true,
 rights:Object.freeze({publicWebsiteUseAuthorized:true}),preserveMaterials:true,
 viewProfile:Object.freeze({activeComet:true,stillFallback:true}),
 taxonomy:Object.freeze({collection:'astronomy',biologicalGroups:Object.freeze([]),systems:Object.freeze(['Solar system']),scale:'planetary',subcollection:'Comet'}),
 studioInfo:Object.freeze({
  system:'Solar system',subtitle:'Illustration of an active comet',
  description:'In Telescope View, orbit to see the bright coma and two tails: a broad, curved dust tail and a narrower ion tail. Switch to Nucleus to examine the solid core without the surrounding gas and dust.',
  view:'The two views depict an illustrative comet, not Tempel 1 or any measured nucleus. The scale, shape, texture, colors and activity are not observations of a specific object.',
  sources:Object.freeze([
   Object.freeze({label:'NASA · Comet facts and activity',href:'https://science.nasa.gov/solar-system/comets/facts/'}),
   Object.freeze({label:'ESA · Structure of a comet',href:'https://www.esa.int/media/structure-of-a-comet-en-270391'}),
  ]),
 }),
});
// Microscopic cutaway, independent of the gross pancreas model.
const pancreaticFront = Object.freeze([-0.09824158169751132,0.14694627579900177,0.984253719146834]);
const pancreaticAcinus = Object.freeze({
 id:'pancreatic-acinus-and-duct', label:'Pancreatic Acinus and Duct', viewMode:'front-cutaway-orbit',
 sourceSHA256:'ca4d8a4cc66359539cc3f01151abc7c3f6892c7becc5cbe00a09c065f8b9c8bd', bytes:5477936, byteBudget:6000000,
 deliveryURL:'/studio/anatomy/nas/pancreatic-acinus-and-duct-ca4d8a4cc6635953.glb',
 thumbnailURL:'/studio/anatomy/library-thumbnails/pancreatic-acinus-and-duct-ea62b8b33f231560.webp',
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true}, preserveMaterials:true, lighting:'balanced',
 structures:[
  {id:'epithelium',label:'Acini and branching duct'},
  {id:'apical-granules',label:'Apical zymogen granules'},
  {id:'periacinar-vessels',label:'Periacinar microvessels'},
  {id:'reticular-support',label:'Fine connective tissue'},
 ],
 taxonomy:{collection:'cells-tissues',biologicalGroups:['human'],systems:['Digestive'],scale:'microscopic',subcollection:'Exocrine pancreas'},
 viewProfile:{
  highDetail:true,stillFallback:true,enableZoom:true,enablePan:false,minDistance:3,maxDistance:35,
  kind:'front-cutaway-orbit',frontDirection:pancreaticFront,openingDirection:pancreaticFront,
  horizontalHalfAngle:Math.PI/6,verticalHalfAngle:Math.PI/18,
  // Frame the reviewed square opening at distance 9.03 and fit its width on phones.
  openingFrame:{width:4.839162415306076,height:4.839162415306076,fov:30,up:[0,1,0]},
 },
 studioInfo:{
  system:'Digestive system',subtitle:'Where pancreatic secretions enter the duct',view:'Microscopic cutaway',
  description:'Acinar cells release digestive enzymes and their precursors into tiny spaces called lumens. Follow the lumens into branching ductules, where duct cells contribute bicarbonate-rich fluid. This magnified educational reconstruction shows one possible arrangement of two pancreatic acini and their ductules. Human connections vary. Cell counts, branching angles, colors and proportions are illustrative.',
 },
});

// The duct cell shares one coordinate system across its cutaway and optional layers.
const ductAngle = [3.8,5.2,28.57];
const ductFrame = (width,height,openingDirection=[0,0,1])=>({
 openingDirection,openingFrame:{width,height,fov:26,up:[0,1,0]},
});
const ductStain = ductFrame(4.8,3.44);
const ductFrames = Object.freeze({
 cell:ductFrame(3.552,3.3,ductAngle), neighbors:ductFrame(4.8,3.44,ductAngle),
 transport:ductFrame(3.552,4.1), he:ductStain, pas:ductStain, aq:ductStain, if:ductStain, tem:ductStain,
});
const pancreaticDuctCell = Object.freeze({
 id:'pancreatic-duct-epithelial-cell', label:'Pancreatic Duct Epithelial Cell',
 sourceSHA256:'8fe4f24244ebf621ff7d2b030734d427ab8f93604e22832d1629045aba5008cb', bytes:25732332, byteBudget:25732332,
 deliveryURL:'/studio/anatomy/nas/pancreatic-duct-epithelial-cell-8fe4f24244ebf621.glb',
 thumbnailURL:'/studio/anatomy/library-thumbnails/pancreatic-duct-epithelial-cell-656aed9996722c9e.webp',
 deliveryScope:'nas-public-website', deliveryApproved:true, publicationApproved:true,
 rights:{publicWebsiteUseAuthorized:true}, preserveMaterials:true, lighting:'balanced',
 structures:[{id:'pancreatic-duct-epithelial-cell',label:'Pancreatic duct epithelial cell'}],
 taxonomy:{collection:'cellular-biology',biologicalGroups:['human'],systems:['Digestive'],scale:'microscopic',subcollection:'Exocrine pancreas'},
 viewProfile:{highDetail:true,stillFallback:true,minDistance:3,maxDistance:55,ductFrames,...ductFrames.cell},
 studioInfo:{
  system:'Digestive system',subtitle:'A cuboidal ductal cell and bicarbonate secretion',view:'Cell cutaway and simulated microscopy',
  description:'Explore a cell lining a small pancreatic duct. Turn the cutaway to see its cuboidal shape, follow bicarbonate and water into the duct, or compare simulated stains on the same anatomy.',
 },
});

export const PUBLIC_STUDIO_MODELS = Object.freeze(sortStudioModels([
 HYDROGEN_ONE,
 HYDROGEN_TWO,
 HYDROGEN_THREE,
 HELIUM_FOUR,
 HELIUM_THREE,
 LITHIUM_SIX,
 LITHIUM_SEVEN,
 BERYLLIUM_NINE,
 BORON_TEN,
 BORON_ELEVEN,
 CARBON_TWELVE,
 CARBON_THIRTEEN,
 NITROGEN_FOURTEEN,
 ...ISOTOPE_MODELS,
 pancreaticAcinus,
 pancreaticDuctCell,
 ...PUBLIC_STUDIO_ORGANS, ...medicationModels, ...oralAnatomyModels, metforminBottle, metforminTablet, atorvastatinTablet, klorConTablet, klorConBottle, lipidBilayer, lipoproteinCutaway, apob100, insulin4f1g, insulinReceptor6pxv, ache4ey4, glut4Wsm, serumAlbumin1ao6, calciumIon, ldlrDocking, milkyWay, sagittarius, activeComet, sun, saturn, uranus, neptune, moon, io, europa, ganymede, callisto, titan, enceladus, triton, charon, jupiter, earth, mars, bennu, ceres, mercury, venus, pluto, vesta, beta2Receptor, octopusArmCutaway, humanInnerEar, handAndForearm, humanWristCutaway, blueDasher, smallSpottedCatshark,
].map(asset=>ASTRONOMY_SPIN[asset.id]
 ? Object.freeze({...asset,viewProfile:withAstronomySpin(asset.id,asset.viewProfile)})
 : asset)));

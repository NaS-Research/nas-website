import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {appearanceModelIds,modelAppearances} from '../../src/lib/anatomy-studio/model-appearances.mjs';
import {publicLearningModules} from '../../src/lib/publicLearningModules.mjs';
import {instituteReturnPath,instituteReturnWithAnchor} from '../../src/lib/auth/institute-access.mjs';
import {studioAnnouncement,studioAnnouncementModels} from '../../src/data/studioAnnouncement.mjs';
import {anatomyStudioReleasePublic} from '../../src/data/anatomyStudioReleasePreview.mjs';
import {articleModelAssets} from '../../src/lib/anatomy-release-preview/interactive-model.mjs';
import {editorialStills} from '../../src/lib/anatomy-release-preview/editorial-media.mjs';
import {mobileDeliveryManifest} from '../../src/lib/anatomy-release-preview/mobile-delivery-manifest.mjs';
import {ALBUTEROL_MODELS} from '../../src/lib/albuterol-models.mjs';

const models=new Map(PUBLIC_STUDIO_MODELS.map(model=>[model.id,model]));
const source=file=>readFileSync(new URL('../../src/'+file,import.meta.url),'utf8');
const byKind=kind=>appearanceModelIds.flatMap(id=>modelAppearances(id).filter(row=>row.kind===kind).map(row=>({id,...row})));

test('all rows are for public models with unique destinations and a supported type',()=>{
 assert.deepEqual(modelAppearances('unknown-id'),[]);
 for(const id of appearanceModelIds){
  assert.ok(models.has(id),id);
  const rows=modelAppearances(id);
  assert.equal(new Set(rows.map(row=>row.href)).size,rows.length,id);
  assert.ok(rows.every(row=>row.title && row.detail && ['lesson','video','research','drug','resource'].includes(row.kind)),id);
 }
});

test('all lesson links point to published modules and restorable sections',async()=>{
 for(const {href,title} of byKind('lesson')){
  const {pathname,hash}=new URL(href,'https://nasresearch.bio');
  assert.equal(publicLearningModules.find(module=>module.href===pathname)?.title,title,href);
  assert.equal(instituteReturnPath(href),href);
  assert.equal(instituteReturnWithAnchor(pathname,hash),href);
  const api=await import('../../src/app/learn/'+pathname.split('/').at(-1)+'/progress.mjs');
  assert.ok(hash);
  assert.equal((api.readSection??api.parseModuleAnchor)(hash),hash.slice(1),href);
 }
});

test('lesson assets match the models and the respiratory stills are still used',()=>{
 for(const [id,file] of [['lipoprotein-cutaway','lipoproteins/LipidModel.jsx'],['saturn','saturn-rings/Stage.jsx']]){
  assert.ok(source('app/learn/'+file).includes('/models/'+id+'/'+models.get(id).sourceSHA256+'/web.glb'),file);
 }
 for(const {id,href} of byKind('lesson')){
  const {pathname}=new URL(href,'https://nasresearch.bio');
  if(['/institute/saliva','/institute/albuterol'].includes(pathname))assert.ok(source('app/learn/'+pathname.split('/').at(-1)+'/page.jsx').includes(id),id);
 }
 const page=source('app/learn/respiratory/page.jsx');
 assert.ok(page.includes(editorialStills.find(item=>item.id==='lungs').src));
 assert.match(page,/acinus-studio-[a-f0-9]+\.webp/);
});

test('the Learning Resources section embeds the registered kidney model',()=>{
 const rows=byKind('resource').filter(row=>row.id==='kidneys');
 assert.deepEqual(rows.map(row=>[row.id,row.href]),[['kidneys','/institute/resources#anatomy-studio']]);
 assert.equal(instituteReturnPath(rows[0].href),rows[0].href);
 assert.match(source('app/learn/resources/page.jsx'),/<LearnAnatomyStudio/);
 const viewer=source('components/learn/LearnAnatomyStudio.jsx');
 assert.match(viewer,/id="anatomy-studio"/);
 assert.match(viewer,/model.id === "kidneys"/);
 assert.match(viewer,/<InteractiveModel asset=\{kidneyModel\}/);
});

test('cover appearances point to the published module and Institute gallery',()=>{
 const home=source('components/member/MemberHome.jsx');
 const module=publicLearningModules.find(entry=>entry.href==='/institute/albuterol');
 assert.equal(module.cover.src,'/learn/albuterol-drug-library-902689b418561e9e.webp');
 const covers=source('data/drugProfileCovers.mjs');
 assert.ok(covers.includes(module.cover.src));
 assert.ok(covers.includes('/learn/atorvastatin-10mg-85337cd334e92b99.jpg'));
 assert.ok(home.includes('id="workspace-drug-library-heading"'));
 const gallery='/institute#workspace-drug-library-heading';
 assert.deepEqual(byKind('resource').filter(row=>row.id!=='kidneys').map(row=>[row.id,row.href]).sort(),[
  ['generic-capped-inhaler',module.href],['generic-capped-inhaler',gallery],['atorvastatin-tablet',gallery],
 ].sort());
});

test('research galleries cover exactly the reviewed published models',()=>{
 const expected=[];
 function add(article,id,anchor){
  assert.equal(article.publicationStatus,'published');
  assert.notEqual(article.visibility,'unlisted');
  expected.push([id,article.title,'/research/'+article.slug+(anchor?'#'+anchor:'')]);
 }
 assert.match(source('components/research/studio-announcement/StudioAnnouncementHero.jsx'),/octopus-orbit-native-5k-v2.mp4/);
 add(studioAnnouncement,'octopus-arm-cutaway','');
 const anchors={featured:'studio-announcement-featured',studies:'look-closer',examples:'studio-announcement-examples'};
 for(const [kind,group] of Object.entries(studioAnnouncementModels)){
  assert.ok(anchors[kind]);
  for(const {id} of group)add(studioAnnouncement,id,anchors[kind]);
 }
 for(const still of editorialStills){
  assert.equal(still.sourceModelSHA256,models.get(still.id).sourceSHA256);
  add(anatomyStudioReleasePublic,still.id,'explore-the-studio-today');
 }
 for(const article of articleModelAssets){
  const transport=mobileDeliveryManifest.assets.find(entry=>entry.modelId===article.id);
  assert.equal(transport.originalSourceSHA256,article.sourceSHA256);
  assert.ok(transport.geometryByteEqualityVerified&&transport.matchedViewAppearanceAccepted);
  assert.ok(source('lib/anatomy-studio/public-registry.mjs').includes(transport.sourceSHA256));
  add(anatomyStudioReleasePublic,article.id,'building-biobank');
 }
 assert.deepEqual(byKind('research').map(({id,title,href})=>[id,title,href]).sort(),expected.sort());
});

test('drug appearances reflect the working 3D gallery, excluding reference-only drug links',()=>{
 assert.match(source('components/learn/AlbuterolModelGallery.jsx'),/id="albuterol-3d"/);
 assert.match(source('app/learn/pharmacy/drugs/[slug]/page.jsx'),/<AlbuterolModelGallery/);
 assert.deepEqual(byKind('drug').map(row=>row.id).sort(),ALBUTEROL_MODELS.map(model=>model.id).sort());
 for(const {id,href} of byKind('drug')){
  assert.equal(href,models.get(id).studioInfo.href);
  assert.equal(href,'/institute/drug-library/albuterol#albuterol-3d');
  assert.equal(models.get(id).sourceSHA256,ALBUTEROL_MODELS.find(item=>item.id===id).sourceSHA256);
 }
});

test('film rows use reviewed public YouTube IDs',()=>{
 const approved=[
  ['bronchial-tree','dzYbrbnu4lc'],
  ['bronchial-tree','30vMt_etNtc'],
  ['lungs','kxq-MxuYT0E'],
  ['lungs','t7zu9urib0s'],
  ['heart','pmw-yY_f0c4'],
  ['internal-heart-cutaway','pmw-yY_f0c4'],
  ['internal-heart-cutaway','10k8BA6baOM'],
  ['kidneys','NcsCwwdzFfk'],
  ['heart','NcsCwwdzFfk'],
  ['brain','NcsCwwdzFfk'],
  ['intestine','NcsCwwdzFfk'],
  ['heart','U4g7IxqUtfg'],
  ['saturn','9ATdg3OL-G0'],
  ['intestine','zpXm6_4ZRQw'],
  ['intestine','3O18vMQag6w'],
 ];
 assert.deepEqual(byKind('video').map(({id,href})=>[id,href]).sort(),
  approved.map(([id,key])=>[id,'https://www.youtube.com/watch?v='+key]).sort());
 const journey=source('app/learn/saturn-rings/Journey.jsx');
 assert.ok(journey.includes('9ATdg3OL-G0'));
 assert.ok(journey.includes(byKind('video').find(row=>row.id==='saturn').title));
});

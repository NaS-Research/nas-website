import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import {PerspectiveCamera,Spherical,Vector3} from 'three';
import {OrbitControls} from 'three-stdlib';
import {clampFrontOrbit,frontOrbitWindow} from '../../src/lib/anatomy-release-preview/orbit-window.mjs';
import {HOME_MODEL_ROSTER} from '../../src/lib/anatomy-studio/home-model-roster.mjs';
import {studioModelTaxonomy} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {STUDIO_MODEL_INFORMATION} from '../../src/lib/anatomy-studio/model-information.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata,publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {indexScene} from '../../src/lib/anatomy-studio/selection.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '../../src/lib/anatomy-studio/studio-library-thumbnails.mjs';

const id='pancreatic-acinus-and-duct';
const sha='ca4d8a4cc66359539cc3f01151abc7c3f6892c7becc5cbe00a09c065f8b9c8bd';
const posterSHA='ea62b8b33f231560562e49889d7e53ceb6df3e2931827cebad4e9f1f5fa8db87';
const path='/studio/anatomy/nas/'+id+'-'+sha.slice(0,16)+'.glb';
const poster='/studio/anatomy/library-thumbnails/'+id+'-'+posterSHA.slice(0,16)+'.webp';
const key='models/'+id+'/'+sha+'/web.glb';
const href='/institute/3d-studio?model='+id;
const page=new URL(href,'https://nasresearch.bio');
const asset=PUBLIC_STUDIO_MODELS.find(model=>model.id===id);
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

test('The microscopic pancreatic cutaway has one public registration and four mapped structures',()=>{
 assert.equal(PUBLIC_STUDIO_MODELS.filter(model=>model.id===id).length,1);
 assert.equal(asset.label,'Pancreatic Acinus and Duct');
 assert.equal(asset.deliveryScope,'nas-public-website');
 assert.equal(asset.deliveryApproved,true);
 assert.equal(asset.publicationApproved,true);
 assert.equal(asset.rights.publicWebsiteUseAuthorized,true);
 assert.equal(asset.preserveMaterials,true);
 assert.equal(asset.lighting,'balanced');
 assert.equal(asset.viewProfile.highDetail,true);
 assert.equal(asset.viewProfile.stillFallback,true);
 assert.deepEqual(asset.viewProfile.openingDirection,[-.09824158169751132,.14694627579900177,.984253719146834]);
 assert.deepEqual(asset.structures.map(({id,label})=>[id,label]),[
  ['epithelium','Acini and branching duct'],
  ['apical-granules','Apical zymogen granules'],
  ['periacinar-vessels','Periacinar microvessels'],
  ['reticular-support','Fine connective tissue'],
 ]);
 const tax=studioModelTaxonomy(asset);
 assert.deepEqual([tax.collection,tax.subcollection,tax.scale],['cells-tissues','Exocrine pancreas','microscopic']);
 assert.deepEqual(tax.biologicalGroups,['human']);
 assert.deepEqual(tax.systems,['Digestive']);
});

test('The release ledger, CDN selection, GLB and WebP match the reviewed v04 pair',async()=>{
 const glb=read(path),image=read(poster);
 assert.equal(hash(glb),sha);
 assert.equal(hash(image),posterSHA);
 assert.equal(glb.length,5477936);
 assert.equal(image.length,159112);
 const {format,width,height}=await sharp(image).metadata();
 assert.deepEqual([format,width,height],['webp',640,640]);
 assert.equal(asset.deliveryURL,path);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(asset.bytes,glb.length);
 assert.ok(asset.byteBudget>=glb.length&&asset.byteBudget<=6000000);
 assert.equal(asset.thumbnailURL,poster);
 assert.equal(STUDIO_LIBRARY_THUMBNAILS[id],poster);
 const ledger=JSON.parse(readFileSync(new URL('../studio-pairs/'+id+'.json',import.meta.url)));
 assert.deepEqual(ledger.at(-1),{id,sha,bytes:glb.length,posterSHA,path,poster,key});
 const url=new URL(path,page);
 const cdn=approvedCdnEntry(asset,url,page);
 assert.equal(cdn.key,key);
 assert.equal(cdn.type,'model/gltf-binary');
 assert.equal(cdn.bytes,glb.length);
 assert.equal(approvedCdnEntry({...asset,id:'pancreas'},url,page),null);
 assert.equal(approvedCdnEntry({...asset,publicationApproved:false},url,page),null);
});

test('The real Studio parser maps every mesh and retains the tissue and surface-film textures',async t=>{
 const bytes=read(path);
 assert.equal(hash(bytes),sha);
 const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.ok([...gltf.buffers,...gltf.images].every(item=>!('uri' in item)));
 // Node lacks browser image decoding. Decode each embedded image before handing it to Three.
 const previous={self:globalThis.self,createImageBitmap:globalThis.createImageBitmap};
 t.after(()=>{
  for(const [name,value] of Object.entries(previous)){
   if(value===undefined)delete globalThis[name];
   else globalThis[name]=value;
  }
 });
 globalThis.self={URL};
 globalThis.createImageBitmap=async blob=>{
  const {data,info}=await sharp(Buffer.from(await blob.arrayBuffer())).raw().toBuffer({resolveWithObject:true});
  return {width:info.width,height:info.height,data};
 };
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 const index=indexScene(model,asset.structures);
 const meshes={},materials=new Set(),images=new Set();
 let triangles=0;
 model.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const part=index.resolve(mesh);
  meshes[part]=(meshes[part]??0)+1;
  triangles+=mesh.geometry.index.count/3;
  const mat=mesh.material;
  materials.add(mat.name);
  assert.ok(mat.isMeshPhysicalMaterial&&mat.clearcoat>0);
  assert.equal(mat.ior,1.375);
  assert.notEqual(mat.normalMap.image,mat.clearcoatNormalMap.image);
  for(const texture of [mat.map,mat.roughnessMap,mat.normalMap,mat.clearcoatNormalMap]){
   assert.deepEqual([texture.image.width,texture.image.height],[512,512]);
   images.add(texture.image);
  }
 });
 assert.deepEqual(meshes,{epithelium:16,'apical-granules':1,'periacinar-vessels':2,'reticular-support':1});
 assert.equal(materials.size,20);
 assert.equal(images.size,4);
 assert.equal(triangles,405376);
});

test('Search and sharing distinguish the acini from the unchanged gross pancreas',()=>{
 const rows=publicStudioSearchRecords.filter(row=>row.href===href);
 assert.equal(rows.length,1);
 assert.equal(rows[0].title,asset.label);
 for(const term of ['Exocrine pancreas','Microscopic','Digestive'])assert.ok(rows[0].keywords.includes(term));
 const metadata=publicStudioMetadata(id);
 assert.equal(metadata.alternates.canonical,page.href);
 assert.equal(metadata.openGraph.images[0].url,poster);
 const info=STUDIO_MODEL_INFORMATION[id];
 const sources=new Set(info.sources.map(source=>source.href));
 assert.ok(sources.has('https://pancreapedia.org/reviews/anatomy-and-histology-of-pancreas'));
 assert.ok(sources.has('https://pubmed.ncbi.nlm.nih.gov/3943696/'));
 assert.ok(sources.has('https://pubmed.ncbi.nlm.nih.gov/1482603/'));
 assert.match(info.illustrated,/illustrative|reconstruction/i);
 const gross=PUBLIC_STUDIO_MODELS.filter(model=>model.id==='pancreas');
 assert.equal(gross.length,1);
 assert.equal(gross[0].label,'Pancreas');
 assert.equal(gross[0].deliveryURL,'/studio/anatomy/atelier/pancreas.glb');
 assert.equal(gross[0].sourceSHA256,'e5213bf8ed66e8ed4eb2a9d1c7a6922fb926eac85de8c5979e780ca1abcaf1c3');
 assert.equal(studioModelTaxonomy(gross[0]).scale,'macroscopic');
 assert.equal(publicStudioMetadata('pancreas').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=pancreas');
 assert.equal(publicStudioSearchRecords.filter(row=>row.href==='/institute/3d-studio?model=pancreas').length,1);
});

test('Studio and featured cutaways share the approved front window, zoom and opening frame',()=>{
 const profile=asset.viewProfile;
 assert.equal(profile.structureControls,undefined);
 assert.equal(asset.viewMode,'front-cutaway-orbit');
 assert.equal(profile.kind,'front-cutaway-orbit');
 assert.deepEqual(profile.frontDirection,profile.openingDirection);
 assert.equal(profile.horizontalHalfAngle,Math.PI/6);
 assert.equal(profile.verticalHalfAngle,Math.PI/18);
 assert.equal(profile.enableZoom,true);
 assert.equal(profile.enablePan,false);
 const {openingFrame:frame}=profile;
 assert.equal(frame.fov,30);
 assert.equal(frame.width,frame.height);
 assert.ok(Math.abs(frame.height/(2*Math.tan(Math.PI/12))-9.03)<1e-5);
 const featured=HOME_MODEL_ROSTER.find(row=>row.id===id);
 assert.equal(featured.href,href);
 assert.deepEqual(featured.asset.viewProfile,profile);
});

test('Rear and extreme pitch attempts stop at the cutaway limits without restricting the gross pancreas',()=>{
 const gross=PUBLIC_STUDIO_MODELS.find(model=>model.id==='pancreas');
 assert.equal(frontOrbitWindow(gross.viewProfile),null);
 const camera=new PerspectiveCamera(asset.viewProfile.openingFrame.fov,1,.01,100);
 const controls=new OrbitControls(camera);
 const front=new Vector3(...asset.viewProfile.openingDirection).normalize();
 const center=new Spherical().setFromVector3(front);
 const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,actual+' ≠ '+expected);
 // Reuse the camera across a switch away from the cutaway and back to it.
 for(const current of [asset,gross,asset]){
  const limits=frontOrbitWindow(current.viewProfile);
  controls.minAzimuthAngle=limits?.minTheta??-Infinity;
  controls.maxAzimuthAngle=limits?.maxTheta??Infinity;
  controls.minPolarAngle=limits?.minPhi??0;
  controls.maxPolarAngle=limits?.maxPhi??Math.PI;
  const rear=new Spherical().setFromVector3(front.clone().multiplyScalar(-9.03));
  camera.position.setFromSpherical(rear);
  controls.update();
  if(current===gross){
   assert.deepEqual(clampFrontOrbit(rear,limits),rear);
   close(camera.position.angleTo(front),Math.PI);
   continue;
  }
  assert.ok(limits);
  close(limits.theta,center.theta);
  close(limits.phi,center.phi);
  assert.ok(camera.position.dot(front)>0);
  for(const side of [-1,1])for(const pitch of [-1,1]){
   const radius=side<0?4.5:15;
   const attempt=new Spherical(radius,center.phi+pitch,center.theta+side*2.8);
   const bounded=clampFrontOrbit(attempt,limits);
   close(bounded.theta,center.theta+side*Math.PI/6);
   close(bounded.phi,center.phi+pitch*Math.PI/18);
   close(bounded.radius,radius);
   camera.position.setFromSpherical(attempt);
   controls.update();
   close(camera.position.distanceTo(new Vector3().setFromSpherical(bounded)),0);
  }
 }
});

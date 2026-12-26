import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Box3, Group, Vector3 } from "three";
import { indexScene } from "./selection.mjs";
import {prepareDuctCell} from './duct-cell-views.mjs';
import {restoreHydrogenScene} from './atomic-views.mjs';

export function disposeModel(root) {
 restoreHydrogenScene(root);
 const geometries = new Set(), materials = new Set(), textures = new Set();
 root.traverse(node => {
  if (node.geometry) geometries.add(node.geometry);
  for (const material of [node.material].flat().filter(Boolean)) {
   materials.add(material);
   for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
   for (const uniform of Object.values(material.uniforms??{})) if (uniform?.value?.isTexture) textures.add(uniform.value);
  }
 });
 textures.forEach(item => item.dispose()); materials.forEach(item => item.dispose()); geometries.forEach(item => item.dispose());
}
export async function parseModel(bytes, asset) {
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'');
 // The reviewed volume uses the nucleus in native GLB coordinates (NASA/ESA concept, not a measured nucleus).
 if(asset.viewProfile?.activeComet)return gltf.scene;
 if(asset.viewProfile?.blackHoleLensing) {
  const {buildSagittarius}=await import('./sagittarius-lensing.mjs');
  return buildSagittarius(gltf);
 }
 if(asset.viewProfile?.volumetricGalaxy) {
  const {buildMilkyWay}=await import('./milky-way-volume.mjs');
  try {return await buildMilkyWay(gltf);}
  catch(error){disposeModel(gltf.scene);throw error;}
 }
 if(asset.id==='uranus') {
  // The native study's diffuse dust is much fainter than the web renderer's
  // default alpha blend. Preserve the approved clear, narrow main rings.
  gltf.scene.traverse(node=>{
   if(!node.isMesh)return;
   for(const material of [node.material].flat()) {
    if(/^Uranus Ring [ζμν] dust \| dark ring particles$/.test(material.name)) material.opacity*=.23;
   }
  });
 }
 const root=new Group();root.name=asset.id;
 if(asset.viewProfile?.spinTarget&&!gltf.scene.getObjectByName(asset.viewProfile.spinTarget)){
  disposeModel(gltf.scene);
  throw Error('The model is missing its approved cloud rotation pivot.');
 }
 if(asset.viewProfile?.ductFrames) {
  try {prepareDuctCell(gltf,root);}
  catch(error){for(const scene of gltf.scenes)disposeModel(scene);throw error;}
 } else if(asset.viewProfile?.atomicViews) {
  const {field,nucleusFrame,layerHeights}=asset.viewProfile.atomicViews;
  // Use exact per-isotope framing when supplied. Copy before setting the nucleus height.
  const heights=layerHeights?{...layerHeights}:{
   'lithium-1s2-2s1':{rho:17.8,iso90:11.2,bohr:5.24,nucleus:7.27},
   'beryllium-1s2-2s2':{rho:12.65,iso90:8.76,bohr:5.7,nucleus:7.98},
   'boron-1s2-2s2-2p1':{rho:10.7,iso90:7.22,bohr:5.7,nucleus:8.3},
   'carbon-1s2-2s2-2p2':{rho:9.25,iso90:6.3,bohr:5.7,nucleus:8.85},
   'nitrogen-1s2-2s2-2p3':{rho:7.82,iso90:5.453,bohr:5.7,nucleus:9.12},
   'oxygen-1s2-2s2-2p4':{rho:6.98,iso90:4.868,bohr:5.7,nucleus:9.12},
   'fluorine-1s2-2s2-2p5':{rho:6.27,iso90:4.371,bohr:5.7,nucleus:9.64},
   'neon-1s2-2s2-2p6':{rho:5.67,iso90:3.953,bohr:5.7,nucleus:10.72},
   'sodium-1s2-2s2-2p6-3s1':{rho:14.8,iso90:4.959,bohr:7.8,nucleus:10.72},
   'magnesium-1s2-2s2-2p6-3s2':{rho:12.6,iso90:7.129,bohr:7.8,nucleus:10.72},
   'aluminum-1s2-2s2-2p6-3s2-3p1':{rho:13.08,iso90:7.398,bohr:7.8,nucleus:10.359},
   'silicon-1s2-2s2-2p6-3s2-3p2':{rho:12.4,iso90:7.012,bohr:7.8,nucleus:11.393},
   'phosphorus-1s2-2s2-2p6-3s2-3p3':{rho:11.49,iso90:6.496,bohr:7.8,nucleus:11.3},
   'sulfur-1s2-2s2-2p6-3s2-3p4':{rho:10.74,iso90:6.075,bohr:7.8,nucleus:12.241},
   'chlorine-1s2-2s2-2p6-3s2-3p5':{rho:10.01,iso90:5.662,bohr:7.8,nucleus:12.426},
   'argon-1s2-2s2-2p6-3s2-3p6':{rho:9.34,iso90:5.28,bohr:7.8,nucleus:13.366},
   'potassium-1s2-2s2-2p6-3s2-3p6-4s1':{rho:17.1,iso90:5.442,bohr:9.8,nucleus:12.363},
   'calcium-1s2-2s2-2p6-3s2-3p6-4s2':{rho:15.8,iso90:6.362,bohr:9.8,nucleus:13.435},
   'scandium-1s2-2s2-2p6-3s2-3p6-3d1-4s2':{rho:14.9,iso90:6.152,bohr:9.8,nucleus:13.471},
   'titanium-1s2-2s2-2p6-3s2-3p6-3d2-4s2':{rho:14.3,iso90:5.796,bohr:9.8,nucleus:13.376},
   'vanadium-1s2-2s2-2p6-3s2-3p6-3d3-4s2':{rho:13.6,iso90:5.46,bohr:9.8,nucleus:14.204},
   'chromium-1s2-2s2-2p6-3s2-3p6-3d5-4s1':{rho:15.7,iso90:4.639,bohr:9.8,nucleus:13.984},
   'manganese-1s2-2s2-2p6-3s2-3p6-3d5-4s2':{rho:13.6,iso90:4.865,bohr:9.8,nucleus:15.164},
   'iron-1s2-2s2-2p6-3s2-3p6-3d6-4s2':{rho:13.2,iso90:4.653,bohr:9.8,nucleus:14.478},
   'cobalt-1s2-2s2-2p6-3s2-3p6-3d7-4s2':{rho:12.9,iso90:4.443,bohr:9.8,nucleus:15.011},
   'nickel-1s2-2s2-2p6-3s2-3p6-3d8-4s2':{rho:12.6,iso90:4.248,bohr:9.8,nucleus:14.843},
   'copper-1s2-2s2-2p6-3s2-3p6-3d10-4s1':{rho:13.2,iso90:3.779,bohr:9.8,nucleus:14.419},
  }[field];
  if(field==='helium-1s2'||heights)root.userData.atomicSource=gltf.asset.extras;
  if(heights){
   if(nucleusFrame){
    heights.nucleus=nucleusFrame.height;
    root.userData.nucleusFrame=nucleusFrame;
   }
   // Map the four reviewed camera heights to Studio's common 4×4 frame.
   // Keep the authored coordinates within each layer, including all three cloud bands.
   for(const layer of gltf.scene.children){
    if(Object.hasOwn(heights,layer.name))layer.scale.setScalar(4/heights[layer.name]);
   }
  }else gltf.scene.scale.setScalar(.5);
  root.add(gltf.scene);
 } else if(asset.viewProfile?.molecularFiles) {
  // Preserve the shared experimental origin and scale across different envelopes.
  gltf.scene.scale.setScalar(.22);
  root.add(gltf.scene);
 } else {
 const box=new Box3().setFromObject(gltf.scene),size=box.getSize(new Vector3()),center=asset.id==='sun'||asset.id==='bennu' ? new Vector3() : box.getCenter(new Vector3());
 const scale=3.8/Math.max(size.x,size.y,size.z,.001);gltf.scene.scale.setScalar(scale);gltf.scene.position.copy(center.multiplyScalar(-scale));root.add(gltf.scene);
 }
 if(asset.viewProfile?.spinAxis && !asset.viewProfile.openingFrame) {
  let fitBox;
  if(asset.viewProfile.fitLegacyTilt) {
   // Preserve Saturn's previously approved size across screen aspect ratios
   // without reapplying the artist pose to the rendered ring system.
   const holder=new Group();
   holder.rotation.set(...asset.viewProfile.fitLegacyTilt);
   holder.add(root);fitBox=new Box3().setFromObject(holder);holder.remove(root);
  } else fitBox=new Box3().setFromObject(root);
  root.userData.astronomyFitSize=Object.freeze(fitBox.getSize(new Vector3()).toArray());
 }
 try{indexScene(root,asset.structures);return root;}catch(error){disposeModel(root);throw error;}
}

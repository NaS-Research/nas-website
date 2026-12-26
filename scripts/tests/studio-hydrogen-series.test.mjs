import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {PerspectiveCamera, Vector3} from 'three';
import {OrbitControls} from 'three-stdlib';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,restoreHydrogenScene} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {HYDROGEN_ONE, HYDROGEN_TWO, HYDROGEN_THREE} from '../../src/lib/anatomy-studio/hydrogen-1.mjs';
import {disposeModel, parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';

const originals=[
 [HYDROGEN_ONE,'4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730'],
 [HYDROGEN_TWO,'7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346'],
 [HYDROGEN_THREE,'faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1'],
];
const ids=['rho','iso90','bohr','nucleus'];
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,actual+' ≠ '+expected);
const marker=new Vector3(2.30,-.18,1.13);

function sphere(mesh,scale,radius){
 mesh.geometry.computeBoundingSphere();
 for(const s of mesh.scale.toArray()){
  close(s,scale);
  close(mesh.geometry.boundingSphere.radius*s,radius);
 }
}

for(const [index,[asset,sha]] of originals.entries())test(asset.id+' preserves electronic scale and uses consistent stationary particle markers',async t=>{
 const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,asset.bytes);
 const {atom}=asset.viewProfile.atomicViews;
 assert.deepEqual([atom.number,atom.mass,atom.charge],[1,index+1,0]);
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 const reference=new Map();
 model.traverse(mesh=>{if(mesh.isMesh)reference.set(mesh.name,{offset:mesh.position.clone(),scale:mesh.scale.clone()});});
 const views=atomicViews(asset,model);
 // Repeated reads must leave the offset multiplier unchanged.
 atomicViews(asset,model);
 assert.deepEqual(views.map(view=>view.id),ids);
 const node=name=>model.getObjectByName(name);
 assert.equal(node('samples').geometry.attributes.position.count,48000);
 assert.equal(node('density1s').material.isShaderMaterial,true);
 const neutrons=['neutron','neutron2'].slice(0,index);
 const schematic=['schematicProton',...['schematicNeutron','schematicNeutron2'].slice(0,index)];
 const expected=[['Proton','+1'],...(index?[['Neutron','0']]:[]),['Electron','−1']];
 assert.deepEqual(views[2].particles.map(p=>[p.name,p.charge]),expected);
 assert.deepEqual([...views[2].names].sort(),[...schematic,'electron'].sort());
 assert.deepEqual([...views[3].names].sort(),['proton',...neutrons].sort());
 for(const {id,hidden} of views){
  for(const key of ids)node(key).visible=!hidden.includes(key);
  assert.deepEqual(ids.filter(key=>node(key).visible),[id]);
  const view=atomicOrbit(model,id);
  close(view.front.length(),1);
  close(view.up.length(),1);
  close(view.front.dot(view.up),0);
  const camera=new PerspectiveCamera(26,1,.001,100);
  camera.up.copy(view.up);
  camera.position.copy(view.front).multiplyScalar(8);
  const orbit=new OrbitControls(camera);
  orbit.update();
  for(let frame=0;frame<90;frame++){
   view.advance(camera,orbit,()=>1,1/60);
   close(node('electron').position.distanceTo(marker),0);
  }
  assert.ok(camera.position.angleTo(view.front)>.05,id+' should rotate the camera');
  close(camera.position.length(),8);
 }
 for(const name of [...schematic,'proton',...neutrons]){
  const {offset,scale}=reference.get(name);
  close(node(name).position.distanceTo(offset.clone().multiplyScalar(.515/scale.x)),0);
 }
 sphere(node('electron'),1,.24);
 for(const name of schematic)sphere(node(name),.515,.3399);
 for(const name of ['proton',...neutrons])sphere(node(name),.515,1.236);
 for(const name of ['samples','boundary','section176','section240']){
  for(const scale of node(name).getWorldScale(new Vector3()).toArray())close(scale,.5);
 }
 restoreHydrogenScene(model);
 for(const [name,{offset,scale}] of reference){
  assert.ok(node(name).position.equals(offset));
  assert.ok(node(name).scale.equals(scale));
 }
 for(const bad of [{byteBudget:asset.byteBudget-1},{sourceSHA256:'0'.repeat(64)}]){
  assert.throws(()=>atomicViews({...asset,...bad},model),/hydrogen asset|isotope/);
 }
});

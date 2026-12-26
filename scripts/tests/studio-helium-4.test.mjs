import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {PerspectiveCamera} from 'three';
import {OrbitControls} from 'three-stdlib';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews, isotopeSummary, usesHydrogenComparison} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {HELIUM_FOUR as asset} from '../../src/lib/anatomy-studio/helium-4.mjs';
import {disposeModel, parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';

const sha='96e9e8da1d46d9261ea51f5fcb25706efe6c776d9c6a4cc0d8a323a05de3c0ad';
const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
const ids=['rho','iso90','bohr','nucleus'];
const spec=asset.viewProfile.atomicViews;

async function load(t){
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
}

test('Neutral helium-4 uses the reviewed two-electron asset and its own probability samples',async t=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,asset.bytes);
 assert.equal(asset.id,'helium-4');
 assert.equal(asset.viewProfile.openingFrame.width,3);
 const {atom}=spec;
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status],['NAS.ATOM.Z002.A004.q0',2,4,0,'Stable']);
 assert.equal(isotopeSummary(atom).primary,true);
 assert.equal(atom.percent,99.999866);
 assert.equal(spec.initial,'rho');
 const model=await load(t);
 const views=atomicViews(asset,model);
 assert.deepEqual(views.map(v=>v.id),ids);
 assert.equal(model.userData.atomicSource.groundState,'1s² ¹S₀');
 assert.equal(model.getObjectByName('samples').geometry.attributes.position.count,65536);
 assert.deepEqual(model.getObjectByName('iso90').children.map(n=>n.name).sort(),['boundary','section']);
 assert.equal(usesHydrogenComparison(model),false);
 assert.equal(model.getObjectByName('density1s'),undefined);
});

test('Only Bohr shows the particle legend, matching both copies of each species in the GLB',async t=>{
 const model=await load(t);
 const views=atomicViews(asset,model);
 const bohr=views.find(v=>v.id==='bohr');
 for(const view of views)if(view!==bohr)assert.equal(view.particles,undefined);
 assert.deepEqual(bohr.particles.map(p=>[p.name,p.charge,p.color]),[
  ['Proton','+1','#e1974f'],['Neutron','0','#adb8c4'],['Electron','−1','#35cbc2'],
 ]);
 for(const id of ['bohr','nucleus']){
  const names=[];
  for(const particle of bohr.particles){
   const electron=particle.name==='Electron';
   if(id==='nucleus'&&electron)continue;
   const prefix=id==='bohr'&&!electron?'schematic-':'';
   for(const suffix of ['A','B']){
    const name=prefix+particle.name.toLowerCase()+suffix;
    names.push(name);
    const marker=model.getObjectByName(id).getObjectByName(name);
    assert.ok(marker?.isMesh,name);
    assert.equal('#'+marker.material.color.getHexString(),particle.color);
   }
  }
  assert.deepEqual(model.getObjectByName(id).children.map(n=>n.name).sort(),names.sort());
 }
});

test('All four helium views orbit independently, with stationary markers and one visible layer',async t=>{
 const model=await load(t);
 const markers=['bohr','nucleus'].flatMap(id=>model.getObjectByName(id).children)
  .map(mesh=>[mesh,mesh.position.clone()]);
 for(const {id,hidden} of atomicViews(asset,model)){
  for(const key of ids)model.getObjectByName(key).visible=!hidden.includes(key);
  assert.deepEqual(ids.filter(key=>model.getObjectByName(key).visible),[id]);
  const view=atomicOrbit(model,id);
  const camera=new PerspectiveCamera(26,1,.001,100);
  camera.up.copy(view.up);
  camera.position.copy(view.front).multiplyScalar(8);
  const controls=new OrbitControls(camera);
  controls.update();
  for(let frame=0;frame<120;frame++){
   view.advance(camera,controls,()=>1,1/60);
   for(const [mesh,position] of markers)assert.ok(mesh.position.equals(position),mesh.name);
  }
  assert.ok(camera.position.angleTo(view.front)>.05,id);
  assert.ok(Math.abs(camera.position.length()-8)<1e-6);
 }
});

test('Helium rejects mismatched isotope metadata and a missing second electron',async t=>{
 const model=await load(t);
 const source=model.userData.atomicSource;
 model.userData.atomicSource={...source,charge:1};
 assert.throws(()=>atomicViews(asset,model),/isotope/);
 model.userData.atomicSource=source;
 model.getObjectByName('electronB').name='missing';
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

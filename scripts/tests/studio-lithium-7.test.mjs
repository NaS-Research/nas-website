import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {PerspectiveCamera} from 'three';
import {OrbitControls} from 'three-stdlib';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,isotopeSummary,setLithiumBand,usesHydrogenComparison} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {LITHIUM_SEVEN as asset} from '../../src/lib/anatomy-studio/lithium-7.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';

const sha='3baaff8c95eea1baa9536bd6f59d6068d6f889278e0dc817822fc5b652ee5a0c';
const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
const spec=asset.viewProfile.atomicViews;
const ids=['rho','iso90','bohr','nucleus'];
const close=(actual,expected,tolerance=1e-6)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' ≠ '+expected);

async function load(t){
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
}

test('Neutral lithium-7 uses its reviewed GLB, ground state and 90% density surface',async t=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,asset.bytes);
 assert.equal(asset.id,'lithium-7');
 const {atom}=spec;
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status],['NAS.ATOM.Z003.A007.q0',3,7,0,'Stable']);
 assert.equal(atom.percent,92.41);
 assert.equal(atom.composition.defaultMass,7);
 assert.equal(isotopeSummary(atom).primary,true);
 assert.equal(spec.field,'lithium-1s2-2s1');
 assert.equal(spec.initial,'rho');
 const model=await load(t);
 const views=atomicViews(asset,model);
 assert.deepEqual(views.map(v=>v.id),ids);
 assert.equal(usesHydrogenComparison(model),false);
 assert.equal(model.getObjectByName('density1s'),undefined);
 const source=model.userData.atomicSource;
 assert.equal(source.groundState,'1s² 2s¹ ²S₁/₂');
 assert.deepEqual(source.sampleRanges,[
  {orbital:'1s',first:0,count:65536},{orbital:'2s',first:65536,count:32768},
 ]);
 const [core,outer]=source.probabilitiesInside90;
 close(2*core+outer,2.7);
 // Compare the actual points in each band against the integrated orbital probabilities.
 const points=model.getObjectByName('samples').geometry.attributes.position;
 for(const [index,{first,count}] of source.sampleRanges.entries()){
  let inside=0;
  for(let i=first;i<first+count;i++){
   if(Math.hypot(points.getX(i),points.getY(i),points.getZ(i))<=source.r90Bohr)inside++;
  }
  close(inside/count,source.probabilitiesInside90[index],1/count);
 }
 for(const name of ['boundary','section']){
  const geometry=model.getObjectByName('iso90').getObjectByName(name).geometry;
  geometry.computeBoundingSphere();
  close(geometry.boundingSphere.radius,source.r90Bohr);
  close(geometry.boundingSphere.radius*source.bohrRadiusPm,238.86,.005);
 }
});

test('Cloud bands switch the matching projected density and sample range together',async t=>{
 const model=await load(t);
 atomicViews(asset,model);
 const samples=model.getObjectByName('samples').geometry;
 const density=model.getObjectByName('lithiumDensity');
 const {band,column,center}=density.material.uniforms;
 assert.equal(samples.attributes.position.count,98304);
 assert.equal(band.value,0);
 const {width,height,data}=column.value.image;
 assert.deepEqual([width,height],[1024,3]);
 // Values at the center and an outer radius from the approved 256-step projection.
 close(center.value,1.6030786037);
 close(data[width],1.5799753666);
 close(data[2*width],.0231033321);
 close(data[width+180],.000001179318,1e-9);
 close(data[2*width+180],.0040338985,1e-8);
 for(let i=0;i<width;i++)close(data[i],data[width+i]+data[2*width+i]);
 for(const [name,index,start,count] of [
  ['core',1,0,65536],['outer',2,65536,32768],['total',0,0,98304],
 ]){
  assert.equal(setLithiumBand(model,name),true);
  assert.equal(setLithiumBand(model,'invalid'),false);
  assert.deepEqual(samples.drawRange,{start,count});
  assert.equal(band.value,index);
 }
 atomicViews(asset,model);
 assert.equal(model.getObjectByName('lithiumDensity'),density);
});

test('Lithium has 3 protons and 4 neutrons in both nuclear views, with 2 inner and 1 outer electron only in Bohr',async t=>{
 const model=await load(t);
 const views=atomicViews(asset,model);
 const bohr=views.find(v=>v.id==='bohr');
 for(const view of views)if(view!==bohr)assert.equal(view.particles,undefined);
 assert.deepEqual(bohr.particles.map(p=>[p.name,p.charge,p.color]),[
  ['Proton','+1','#e1974f'],['Neutron','0','#adb8c4'],['Electron','−1','#35cbc2'],
 ]);
 assert.equal(bohr.stationary,true);
 for(const id of ['bohr','nucleus']){
  const layer=model.getObjectByName(id);
  const expected=[];
  for(const particle of bohr.particles){
   const electron=particle.name==='Electron';
   if(id==='nucleus'&&electron)continue;
   const prefix=id==='bohr'&&!electron?'schematic-':'';
   for(const suffix of particle.name==='Neutron'?'ABCD':'ABC'){
    const name=prefix+particle.name.toLowerCase()+suffix;
    expected.push(name);
    const marker=layer.getObjectByName(name);
    assert.ok(marker?.isMesh,name);
    assert.equal('#'+marker.material.color.getHexString(),particle.color);
   }
  }
  assert.deepEqual(layer.children.map(n=>n.name).sort(),expected.sort());
 }
 const radius=suffix=>model.getObjectByName('electron'+suffix).position.length();
 close(radius('A'),radius('B'));
 assert.ok(radius('C')>radius('A'));
});

test('All four lithium views move the camera while keeping their particle markers stationary',async t=>{
 const model=await load(t);
 const views=atomicViews(asset,model);
 const heights={rho:17.8,iso90:11.2,bohr:5.24,nucleus:7.27};
 const markers=['bohr','nucleus'].flatMap(id=>model.getObjectByName(id).children)
  .map(mesh=>[mesh,mesh.position.clone()]);
 for(const {id,hidden} of views){
  for(const key of ids)model.getObjectByName(key).visible=!hidden.includes(key);
  assert.deepEqual(ids.filter(key=>model.getObjectByName(key).visible),[id]);
  for(const scale of model.getObjectByName(id).scale.toArray())close(scale*heights[id],4);
  const view=atomicOrbit(model,id);
  close(view.up.y,1);
  close(view.front.length(),1);
  const camera=new PerspectiveCamera(26,1,.001,100);
  camera.up.copy(view.up);
  camera.position.copy(view.front).multiplyScalar(8);
  const controls=new OrbitControls(camera);
  controls.update();
  const start=camera.position.clone();
  view.advance(camera,controls,()=>0,1/60);
  close(start.distanceTo(camera.position),0);
  for(let frame=0;frame<120;frame++){
   view.advance(camera,controls,()=>1,1/60);
   for(const [mesh,position] of markers)assert.ok(mesh.position.equals(position),mesh.name);
  }
  assert.ok(camera.position.angleTo(view.front)>.05,id);
  close(camera.position.length(),8);
 }
});

test('Lithium rejects changed charge and incomplete shell or nuclear content',async t=>{
 const model=await load(t);
 const source=model.userData.atomicSource;
 model.userData.atomicSource={...source,charge:1};
 assert.throws(()=>atomicViews(asset,model),/isotope/);
 model.userData.atomicSource=source;
 for(const name of ['electronC','schematic-neutronD','neutronD']){
  const marker=model.getObjectByName(name);
  marker.name='missing';
  assert.throws(()=>atomicViews(asset,model),/isotope/);
  marker.name=name;
 }
});

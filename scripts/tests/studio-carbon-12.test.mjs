import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {Vector3} from 'three';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,elementGroups,isotopeSummary,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

const asset=PUBLIC_STUDIO_MODELS.find(item=>item.id==='carbon-12');
const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
async function load(t,entry=asset,buffer=bytes){
 const model=await parseModel(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length),entry);
 t.after(()=>disposeModel(model));
 return model;
}

test('Carbon opens on stable carbon-12 with its representative abundance and natural range',()=>{
 const sha='18a32836abc34a3d47702e7d91e62fbbd05c891369ce759f1373d51319e0abe0';
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,4500860);
 assert.equal(asset.bytes,bytes.length);
 const carbon=elementGroups(PUBLIC_STUDIO_MODELS).find(group=>group.number===6);
 assert.deepEqual(carbon.models.map(model=>model.id),['carbon-12','carbon-13']);
 assert.equal(carbon.primary.id,'carbon-12');
 assert.equal(publicStudioMetadata('carbon').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=carbon-12');
 const {atom,initial,field}=asset.viewProfile.atomicViews;
 assert.deepEqual([initial,field],['rho','carbon-1s2-2s2-2p2']);
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status,atom.percent],
  ['NAS.ATOM.Z006.A012.q0',6,12,0,'Stable',98.93]);
 assert.deepEqual(atom.composition.range,[98.84,99.04]);
 const summary=isotopeSummary(atom);
 assert.equal(summary.primary,true);
 assert.equal(summary.badge,'Most abundant isotope');
 assert.match(summary.detail,/98\.84–99\.04%/);
 assert.match(summary.detail,/NIST.*98\.93%/);
});

function checkCarbonViews(entry,model,neutrons){
 const layers=atomicViews(entry,model);
 const ids=['rho','iso90','bohr','nucleus'];
 assert.deepEqual(layers.map(layer=>layer.id),ids);
 assert.deepEqual(layers.filter(layer=>layer.particles).map(layer=>layer.id),['bohr']);
 const bohr=model.getObjectByName('bohr');
 const positions=bohr.children.map(node=>node.position.clone());
 for(const layer of layers){
  assert.deepEqual(layer.hidden,ids.filter(id=>id!==layer.id));
  const motion=atomicOrbit(model,layer.id);
  assert.deepEqual(motion.up.toArray(),[0,1,0]);
  const start=motion.front.clone().multiplyScalar(5);
  const camera={position:start.clone()},orbit={target:new Vector3(),update(){}};
  motion.advance(camera,orbit,()=>0,.05);
  assert.ok(camera.position.equals(start));
  motion.advance(camera,orbit,()=>1,.05);
  assert.ok(camera.position.distanceTo(start)>1e-5);
  assert.ok(Math.abs(camera.position.length()-5)<1e-10);
 }
 assert.deepEqual(bohr.children.map(node=>node.position),positions);
 for(const id of ['bohr','nucleus']){
  const group=model.getObjectByName(id);
  for(const [type,count] of [['proton',6],['neutron',neutrons],['electron',id==='bohr'?6:0]])
   assert.equal(group.children.filter(node=>node.name.includes(type)).length,count);
 }
}

test('The four Y-up views orbit the camera while all carbon-12 markers stay fixed',async t=>{
 const model=await load(t);
 checkCarbonViews(asset,model,6);
 model.getObjectByName('electronF').name='missing';
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

test('The 1s² core and orientation-averaged 2s² 2p² valence account for six electrons',async t=>{
 const model=await load(t);
 atomicViews(asset,model);
 const source=model.userData.atomicSource;
 assert.equal(source.groundState,'1s² 2s² 2p² ³P₀');
 assert.deepEqual(source.terrestrialInterval,[.9884,.9904]);
 assert.deepEqual(source.sampleRanges.map(r=>[r.orbital,r.first,r.count]),[
  ['1s',0,65536],['2s',65536,65536],['2p',131072,65536],
 ]);
 const samples=model.getObjectByName('samples').geometry;
 assert.equal(samples.attributes.position.count,196608);
 const {band,column}=model.getObjectByName('carbonDensity').material.uniforms;
 const {width,height,data}=column.value.image;
 assert.deepEqual([width,height],[1024,3]);
 // Independent projections of the GLB basis on the 256-step grid. Each
 // valence sum lists the 2s² contribution followed by the 2p² contribution.
 assert.ok(Math.abs(data[width]-3.4620195735)<1e-6);
 assert.ok(Math.abs(data[2*width]-(.1727548554+.0473255390))<1e-7);
 assert.ok(Math.abs(data[2*width+50]-(.0408650907+.0353013107))<1e-7);
 assert.ok(Math.abs(data[2*width+180]-(.0004887639+.0008795530))<1e-8);
 for(const [mode,row,start,count,electrons] of [['core',1,0,65536,2],['outer',2,65536,131072,4],['total',0,0,196608,6]]){
  assert.ok(setOrbitalBand(model,mode));
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start,count});
  // Recover shell occupancy from the radially integrated probability column.
  const dr=18/(width-1);
  let sum=0;
  for(let i=1;i<width;i++)sum+=i*data[row*width+i];
  assert.ok(Math.abs(6*2*Math.PI*dr*dr*sum-electrons)<.005,mode);
 }
 const surface=model.getObjectByName('boundary').geometry;
 surface.computeBoundingSphere();
 assert.ok(Math.abs(surface.boundingSphere.radius*source.bohrRadiusPm-129.467)<.005);
 const [oneS,twoS,twoP]=source.probabilitiesInside90;
 assert.ok(Math.abs(2*oneS+2*twoS+2*twoP-5.4)<1e-6);
});

test('Carbon-13 adds one neutron while retaining the neutral carbon electron density',async t=>{
 const thirteen=PUBLIC_STUDIO_MODELS.find(item=>item.id==='carbon-13');
 const buffer=readFileSync(new URL('../../public'+thirteen.deliveryURL,import.meta.url));
 const sha='6754a3992cc0623eb91ad9cb5df41b39952b9c12d96fe7ad2abb1adfb6baf691';
 assert.equal(createHash('sha256').update(buffer).digest('hex'),sha);
 assert.equal(thirteen.sourceSHA256,sha);
 assert.equal(buffer.length,4501156);
 assert.equal(thirteen.bytes,buffer.length);
 assert.equal(publicStudioMetadata('carbon-13').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=carbon-13');
 const {atom,initial,field}=thirteen.viewProfile.atomicViews;
 assert.deepEqual([initial,field],['rho','carbon-1s2-2s2-2p2']);
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status,atom.percent],
  ['NAS.ATOM.Z006.A013.q0',6,13,0,'Stable',1.07]);
 assert.deepEqual(atom.composition.range,[.96,1.16]);
 const summary=isotopeSummary(atom);
 assert.equal(summary.primary,false);
 assert.equal(summary.badge,null);
 assert.match(summary.detail,/0\.96–1\.16%/);
 assert.match(summary.detail,/NIST.*1\.07%/);

 const model=await load(t,thirteen,buffer);
 checkCarbonViews(thirteen,model,7);
 const ref=await load(t);
 atomicViews(asset,ref);
 const source=model.userData.atomicSource;
 assert.equal(source.neutralMassDa,'13.003354835(2)');
 assert.deepEqual(source.terrestrialInterval,[.0096,.0116]);
 for(const key of ['groundState','basis_n_zeta_c','rawNorm','sampleRanges','r90Pm','probabilitiesInside90'])
  assert.deepEqual(source[key],ref.userData.atomicSource[key],key);
 const density=scene=>scene.getObjectByName('carbonDensity').material.uniforms;
 assert.deepEqual(density(model).column.value.image.data,density(ref).column.value.image.data);
 for(const mode of ['core','outer','total']){
  assert.ok(setOrbitalBand(model,mode));
  assert.ok(setOrbitalBand(ref,mode));
  assert.equal(density(model).band.value,density(ref).band.value);
  assert.deepEqual(model.getObjectByName('samples').geometry.drawRange,ref.getObjectByName('samples').geometry.drawRange);
 }

 // A nested neutron retains its name and layer but violates the direct-parent check.
 for(const [layer,name] of [['nucleus','neutronG'],['bohr','schematic-neutronG']]){
  const group=model.getObjectByName(layer);
  const neutron=group.getObjectByName(name);
  assert.equal(neutron.parent,group);
  group.remove(neutron);
  assert.throws(()=>atomicViews(thirteen,model),/isotope/);
  group.children.find(node=>node.name.includes('proton')).add(neutron);
  assert.throws(()=>atomicViews(thirteen,model),/isotope/);
  group.add(neutron);
  assert.doesNotThrow(()=>atomicViews(thirteen,model));
 }
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

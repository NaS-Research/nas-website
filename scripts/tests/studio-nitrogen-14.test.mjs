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

const asset=PUBLIC_STUDIO_MODELS.find(item=>item.id==='nitrogen-14');
const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
async function load(t){
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
}

test('Nitrogen opens on stable nitrogen-14 with its representative abundance and natural range',()=>{
 const sha='97db97b2b96d8e73d0b7fb34e8f7cecec97d26100d901bed36ae3e9b3d0a9555';
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,4899568);
 assert.equal(asset.bytes,bytes.length);
 const nitrogen=elementGroups(PUBLIC_STUDIO_MODELS).find(group=>group.number===7);
 assert.equal(nitrogen.models.filter(model=>model.id==='nitrogen-14').length,1);
 assert.equal(nitrogen.primary.id,'nitrogen-14');
 assert.equal(publicStudioMetadata('nitrogen').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=nitrogen-14');
 const {atom,initial,field}=asset.viewProfile.atomicViews;
 assert.deepEqual([initial,field],['rho','nitrogen-1s2-2s2-2p3']);
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status,atom.percent],
  ['NAS.ATOM.Z007.A014.q0',7,14,0,'Stable',99.636]);
 assert.deepEqual(atom.composition.range,[99.578,99.663]);
 const summary=isotopeSummary(atom);
 assert.equal(summary.primary,true);
 assert.equal(summary.badge,'Most abundant isotope');
 assert.match(summary.detail,/99\.578–99\.663%/);
 assert.match(summary.detail,/NIST.*99\.636%/);
});

test('The camera orbits fixed nitrogen-14 markers and only the Bohr view has a particle key',async t=>{
 const model=await load(t);
 const layers=atomicViews(asset,model);
 const ids=['rho','iso90','bohr','nucleus'];
 assert.deepEqual(layers.map(layer=>layer.id),ids);
 assert.deepEqual(layers.filter(layer=>layer.particles).map(layer=>layer.id),['bohr']);
 const key=layers.find(layer=>layer.id==='bohr').particles;
 assert.deepEqual(key.map(p=>[p.name,p.charge,p.color]),[
  ['Proton','+1','#e1974f'],['Neutron','0','#adb8c4'],['Electron','−1','#35cbc2'],
 ]);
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
  for(const [type,count] of [['proton',7],['neutron',7],['electron',id==='bohr'?7:0]])
   assert.equal(group.children.filter(node=>node.name.includes(type)).length,count);
 }
 // Keep names and layers intact but violate the required direct parent.
 for(const name of ['protonG','neutronG','schematic-protonG','schematic-neutronG','electronG']){
  const node=model.getObjectByName(name),parent=node.parent;
  parent.children.find(other=>other!==node).add(node);
  assert.throws(()=>atomicViews(asset,model),/isotope/,name);
  parent.add(node);
  assert.doesNotThrow(()=>atomicViews(asset,model));
 }
});

test('The 1s² core and orientation-averaged 2s² 2p³ valence account for seven electrons',async t=>{
 const model=await load(t);
 atomicViews(asset,model);
 const source=model.userData.atomicSource;
 assert.equal(source.groundState,'1s² 2s² 2p³ ⁴S°₃/₂');
 assert.deepEqual(source.terrestrialInterval,[.99578,.99663]);
 assert.deepEqual(source.sampleRanges.map(r=>[r.orbital,r.first,r.count]),[
  ['1s',0,65536],['2s',65536,65536],['2p',131072,98304],
 ]);
 const samples=model.getObjectByName('samples').geometry;
 assert.equal(samples.attributes.position.count,229376);
 const {band,column}=model.getObjectByName('nitrogenDensity').material.uniforms;
 const {width,height,data}=column.value.image;
 assert.deepEqual([width,height],[1024,3]);
 // Independent projections of the GLB basis on the 256-step grid. Each
 // valence sum lists the 2s² contribution followed by the 2p³ contribution.
 assert.ok(Math.abs(data[width]-4.0870835270)<1e-6);
 assert.ok(Math.abs(data[2*width]-(.2162427054+.0911471468))<1e-7);
 assert.ok(Math.abs(data[2*width+50]-(.0412627286+.0526209123))<1e-7);
 assert.ok(Math.abs(data[2*width+180]-(.0001570309+.0005182947))<1e-8);
 for(const [mode,row,start,count,electrons] of [['core',1,0,65536,2],['outer',2,65536,163840,5],['total',0,0,229376,7]]){
  assert.ok(setOrbitalBand(model,mode));
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start,count});
  // Recover shell occupancy from the radially integrated probability column.
  const dr=18/(width-1);
  let sum=0;
  // Simpson's 3/8 rule on 1023 intervals resolves the sharp central peak.
  for(let i=1;i<width;i++){
   const weight=i===width-1?1:i%3===0?2:3;
   sum+=weight*i*data[row*width+i];
  }
  assert.ok(Math.abs(7*2*Math.PI*dr*dr*sum*3/8-electrons)<.002,mode);
 }
 const surface=model.getObjectByName('boundary').geometry;
 surface.computeBoundingSphere();
 assert.ok(Math.abs(surface.boundingSphere.radius*source.bohrRadiusPm-110.97652)<.005);
 const [oneS,twoS,twoP]=source.probabilitiesInside90;
 assert.ok(Math.abs(2*oneS+2*twoS+3*twoP-6.3)<1e-6);
});

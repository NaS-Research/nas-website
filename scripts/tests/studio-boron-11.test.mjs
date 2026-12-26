import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,elementGroups,isotopeSummary,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {BORON_ELEVEN as asset} from '../../src/lib/anatomy-studio/boron-11.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
async function load(t){
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
}

test('Neutral boron-11 remains the default boron isotope and opens on its cloud',async t=>{
 const sha='f00e3b9391106f7fb9e0c464430c64b818dc0289e7834e8820698f25715efd1e';
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(asset.sourceSHA256,sha);
 assert.equal(bytes.length,4102760);
 const boron=elementGroups(PUBLIC_STUDIO_MODELS).find(group=>group.number===5);
 assert.deepEqual(boron.models.map(model=>model.id),['boron-10','boron-11']);
 assert.equal(boron.primary.id,'boron-11');
 assert.equal(publicStudioMetadata('boron-10').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=boron-10');
 assert.equal(publicStudioMetadata('boron').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=boron-11');
 const {atom,initial,field}=asset.viewProfile.atomicViews;
 assert.deepEqual([initial,field],['rho','boron-1s2-2s2-2p1']);
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.percent],['NAS.ATOM.Z005.A011.q0',5,11,0,80.1]);
 assert.deepEqual(atom.composition.range,[79.6,81.1]);
 assert.equal(isotopeSummary(atom).badge,'Most abundant isotope');
 const model=await load(t);
 const layers=atomicViews(asset,model);
 assert.deepEqual(layers.map(layer=>layer.id),['rho','iso90','bohr','nucleus']);
 for(const layer of layers){
  assert.equal(layer.hidden.length,3);
  assert.equal(!!layer.particles,layer.id==='bohr');
  assert.equal(atomicOrbit(model,layer.id).up.y,1);
 }
 for(const id of ['bohr','nucleus']){
  const group=model.getObjectByName(id);
  for(const [type,total] of [['proton',5],['neutron',6],['electron',id==='bohr'?5:0]])
   assert.equal(group.children.filter(node=>node.name.includes(type)).length,total);
 }
 model.getObjectByName('electronE').name='missing';
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

test('The outer band includes both 2s electrons and the orientation-averaged 2p electron',async t=>{
 const model=await load(t);
 atomicViews(asset,model);
 const source=model.userData.atomicSource;
 assert.equal(source.groundState,'1s² 2s² 2p¹ ²P°₁/₂');
 assert.deepEqual(source.sampleRanges.map(r=>[r.orbital,r.first,r.count]),[
  ['1s',0,65536],['2s',65536,65536],['2p',131072,32768],
 ]);
 const samples=model.getObjectByName('samples').geometry;
 assert.equal(samples.attributes.position.count,163840);
 const {band,column}=model.getObjectByName('boronDensity').material.uniforms;
 const {width,height,data}=column.value.image;
 assert.deepEqual([width,height],[1024,3]);
 // Independent projections on the study's 256-step grid, separating 2s and 2p.
 assert.ok(Math.abs(data[width]-2.8362222934)<1e-6);
 assert.ok(Math.abs(data[2*width]-(.1289169460+.0168668718))<1e-7);
 assert.ok(Math.abs(data[2*width+50]-(.0350354794+.0155647174))<1e-7);
 for(const [mode,row,start,count,electrons] of [['core',1,0,65536,2],['outer',2,65536,98304,3],['total',0,0,163840,5]]){
  assert.ok(setOrbitalBand(model,mode));
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start,count});
  // Integrate 2πr dr over the projected probability density, then recover occupancy.
  const dr=18/(width-1);
  let sum=0;
  for(let i=1;i<width;i++)sum+=i*data[row*width+i];
  assert.ok(Math.abs(5*2*Math.PI*dr*dr*sum-electrons)<.005,mode);
 }
 const surface=model.getObjectByName('boundary').geometry;
 surface.computeBoundingSphere();
 assert.ok(Math.abs(surface.boundingSphere.radius*source.bohrRadiusPm-154.60945)<.005);
 const [oneS,twoS,twoP]=source.probabilitiesInside90;
 assert.ok(Math.abs(2*oneS+2*twoS+twoP-4.5)<1e-6);
});

test('Boron-10 has five neutrons and the same neutral electronic field as boron-11',async t=>{
 const ten=PUBLIC_STUDIO_MODELS.find(item=>item.id==='boron-10');
 const {atom}=ten.viewProfile.atomicViews;
 assert.deepEqual([atom.key,atom.charge,atom.number,atom.mass,atom.percent,atom.status],['NAS.ATOM.Z005.A010.q0',0,5,10,19.9,'Stable']);
 assert.equal(isotopeSummary(atom).primary,false);
 assert.match(isotopeSummary(atom).detail,/18\.9–20\.4%/);
 const buffer=readFileSync(new URL('../../public'+ten.deliveryURL,import.meta.url));
 assert.equal(buffer.length,4102476);
 assert.equal(createHash('sha256').update(buffer).digest('hex'),'c4d4985ba77607ae85ed719f03406b4fc39341e1fcc0fb8badfc2626da8af73b');
 const model=await parseModel(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length),ten);
 t.after(()=>disposeModel(model));
 const layers=atomicViews(ten,model);
 assert.deepEqual(layers.map(layer=>layer.id),['rho','iso90','bohr','nucleus']);
 assert.deepEqual(layers.filter(v=>v.particles).map(v=>v.id),['bohr']);
 for(const id of ['bohr','nucleus']){
  const children=model.getObjectByName(id).children;
  assert.deepEqual(['proton','neutron','electron'].map(type=>children.filter(n=>n.name.includes(type)).length),
   [5,5,id==='bohr'?5:0]);
 }
 const ref=await load(t);
 const source=model.userData.atomicSource;
 assert.equal(source.neutralMassDa,'10.0129369(1)');
 assert.deepEqual(source.terrestrialInterval,[.189,.204]);
 assert.equal(source.r90Pm,ref.userData.atomicSource.r90Pm);
 assert.deepEqual(source.basis_n_zeta_c,ref.userData.atomicSource.basis_n_zeta_c);
 for(const [mode,count] of [['outer',98304],['core',65536],['total',163840]]){
  assert.ok(setOrbitalBand(model,mode));
  assert.equal(model.getObjectByName('samples').geometry.drawRange.count,count);
 }
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

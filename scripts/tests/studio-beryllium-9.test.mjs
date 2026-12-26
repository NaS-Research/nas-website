import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {BERYLLIUM_NINE as asset} from '../../src/lib/anatomy-studio/beryllium-9.mjs';
import {atomicViews,isotopeSummary,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';

const bytes=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
const load=async t=>{
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
};

test('Neutral beryllium-9 has four distinct views and is the default beryllium isotope',async t=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'2d0c57fb02926c0462a1d6ea80fb89cbc330d15cd72ac5b4ca8efd7d874d1d9e');
 assert.equal(bytes.length,3703856);
 assert.equal(publicStudioMetadata('beryllium').alternates.canonical,'https://nasresearch.bio/institute/3d-studio?model=beryllium-9');
 const {atom}=asset.viewProfile.atomicViews;
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.percent],['NAS.ATOM.Z004.A009.q0',4,9,0,100]);
 assert.equal(isotopeSummary(atom).badge,'Only stable isotope');
 const model=await load(t);
 const layers=atomicViews(asset,model);
 assert.deepEqual(layers.map(x=>x.id),['rho','iso90','bohr','nucleus']);
 for(const layer of layers){
  assert.equal(layer.hidden.length,3);
  assert.equal(!!layer.particles,layer.id==='bohr');
  assert.equal(atomicOrbit(model,layer.id).up.y,1);
 }
 for(const id of ['bohr','nucleus']){
  const group=model.getObjectByName(id);
  for(const [type,total] of [['proton',4],['neutron',5],['electron',id==='bohr'?4:0]])
   assert.equal(group.children.filter(m=>m.name.includes(type)).length,total);
 }
 const electron=model.getObjectByName('electronD');
 electron.name='missing';
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

test('The Be field uses equal 1s and 2s populations and the Be-specific 90% surface',async t=>{
 const model=await load(t);
 atomicViews(asset,model);
 const samples=model.getObjectByName('samples').geometry;
 const {band,column}=model.getObjectByName('berylliumDensity').material.uniforms;
 const {width,data}=column.value.image;
 // Central projection of the reviewed Be orbitals on the 256-step grid.
 assert.ok(Math.abs(data[width]-2.20906734)<1e-6);
 assert.ok(Math.abs(data[2*width]-.08402252)<1e-6);
 for(const [mode,row,start,count] of [['core',1,0,65536],['outer',2,65536,65536],['total',0,0,131072]]){
  assert.ok(setOrbitalBand(model,mode));
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start,count});
 }
 const source=model.userData.atomicSource;
 assert.equal(source.groundState,'1s² 2s² ¹S₀');
 const surface=model.getObjectByName('boundary').geometry;
 surface.computeBoundingSphere();
 assert.ok(Math.abs(surface.boundingSphere.radius*source.bohrRadiusPm-186.70)<.005);
 const [core,valence]=source.probabilitiesInside90;
 assert.ok(Math.abs(2*core+2*valence-3.6)<1e-6);
 source.isotopeID='NAS.ATOM.Z003.A007.q0';
 assert.throws(()=>atomicViews(asset,model),/isotope/);
});

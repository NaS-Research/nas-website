import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {PerspectiveCamera} from 'three';
import {OrbitControls} from 'three-stdlib';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,isotopeSummary,setLithiumBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {LITHIUM_SIX as six,LITHIUM_SEVEN as seven} from '../../src/lib/anatomy-studio/lithium-7.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';

const sha='ac97386dfea8513b3e2da49d5af6f65e8569fc31f163cbb4d89bf1cd538b5ba0';
const read=asset=>readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));

async function load(t,asset){
 const bytes=read(asset);
 const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
 t.after(()=>disposeModel(model));
 return model;
}

test('Lithium-6 has its own verified model and canonical page while Lithium still defaults to ⁷Li',async t=>{
 const bytes=read(six);
 assert.equal(bytes.length,3305348);
 assert.equal(six.bytes,bytes.length);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
 assert.equal(six.sourceSHA256,sha);
 const {atom}=six.viewProfile.atomicViews;
 assert.deepEqual([atom.key,atom.number,atom.mass,atom.charge,atom.status],['NAS.ATOM.Z003.A006.q0',3,6,0,'Stable']);
 assert.equal(atom.percent,7.59);
 assert.equal(atom.composition.defaultMass,7);
 assert.equal(isotopeSummary(atom).primary,false);
 const prefix='https://nasresearch.bio/institute/3d-studio?model=';
 assert.equal(publicStudioMetadata('lithium-6').alternates.canonical,prefix+'lithium-6');
 assert.equal(publicStudioMetadata('lithium').alternates.canonical,prefix+'lithium-7');
 const model=await load(t,six);
 const source=model.userData.atomicSource;
 assert.equal(source.isotopeID,atom.key);
 assert.equal(source.defaultIsotope,false);
 assert.deepEqual([source.nuclearSpin,source.nuclearParity],[1,'+']);
 assert.equal(source.groundState,'1s² 2s¹ ²S₁/₂');
});

test('The two lithium isotopes share electronic geometry but reject swapped models',async t=>{
 const a=await load(t,six),b=await load(t,seven);
 assert.throws(()=>atomicViews(seven,a),/isotope/);
 assert.throws(()=>atomicViews(six,b),/isotope/);
 atomicViews(six,a);
 atomicViews(seven,b);
 for(const name of ['samples','boundary','section']){
  const positions=model=>model.getObjectByName(name).geometry.attributes.position.array;
  assert.deepEqual(positions(a),positions(b),name);
 }
 for(const [band,start,count] of [['core',0,65536],['outer',65536,32768],['total',0,98304]]){
  assert.equal(setLithiumBand(a,band),true);
  assert.deepEqual(a.getObjectByName('samples').geometry.drawRange,{start,count});
  assert.deepEqual(b.getObjectByName('samples').geometry.drawRange,{start:0,count:98304});
 }
});

test('Lithium-6 has three protons, three neutrons and three stationary Bohr electrons across four views',async t=>{
 const model=await load(t,six);
 const views=atomicViews(six,model);
 const ids=['rho','iso90','bohr','nucleus'];
 assert.deepEqual(views.map(v=>v.id),ids);
 const nucleons=['protonA','protonB','protonC','neutronA','neutronB','neutronC'];
 const schematic=[...nucleons.map(name=>'schematic-'+name),'electronA','electronB','electronC'];
 const markers=[];
 for(const [id,names] of [['bohr',schematic],['nucleus',nucleons]]){
  const meshes=model.getObjectByName(id).children;
  assert.deepEqual(meshes.map(mesh=>mesh.name).sort(),names.sort());
  for(const mesh of meshes){
   assert.ok(mesh.isMesh);
   markers.push([mesh,mesh.position.clone()]);
  }
 }
 for(const {id,hidden,particles} of views){
  if(id==='bohr')assert.deepEqual(particles.map(p=>p.name),['Proton','Neutron','Electron']);
  else assert.equal(particles,undefined);
  for(const key of ids)model.getObjectByName(key).visible=!hidden.includes(key);
  assert.deepEqual(ids.filter(key=>model.getObjectByName(key).visible),[id]);
  const orbit=atomicOrbit(model,id);
  const camera=new PerspectiveCamera(26,1,.001,100);
  camera.up.copy(orbit.up);
  camera.position.copy(orbit.front).multiplyScalar(8);
  const controls=new OrbitControls(camera);
  controls.update();
  for(let i=0;i<120;i++)orbit.advance(camera,controls,()=>1,1/60);
  assert.ok(camera.position.angleTo(orbit.front)>.05,id);
  for(const [mesh,position] of markers)assert.ok(mesh.position.equals(position),mesh.name);
 }
 model.getObjectByName('neutronC').name='missing';
 assert.throws(()=>atomicViews(six,model),/isotope/);
});

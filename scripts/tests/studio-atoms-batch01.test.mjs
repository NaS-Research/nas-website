import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,elementGroups,isotopeSummary,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

// Approved public derivatives in release order: ID, representative %, bytes, SHA-256.
const batch=[
 ['nitrogen-15',0.364,4899836,'8f47982ab0b0e126c3047ebac7a0f716f228464d482a38fe4bd76581dab6e3e6'],
 ['oxygen-16',99.757,5298116,'30d452d33393aee58600e051c065563e36cd4af407032ffc65cd07fbc0a7c02a'],
 ['oxygen-18',0.205,5298644,'9dd56bdcfcb0990c5a46ab5267b9f8514bf33a61404f90a1acd74f6d7863ba71'],
 ['oxygen-17',0.038,5298416,'d60618fc16311e99325a8b32dab661b78501b055bd67460bf2a1e3d18722c88b'],
 ['fluorine-19',100.0,5696932,'77002eeab3e3afe355cda64f4dccf6b2912cff27f82a7061e915e11cfef5c94f'],
 ['neon-20',90.48,6095248,'5f6522232e0a799fbdf9e663be36f2d30fe86e891abeca21a07a15215f33da0c'],
 ['neon-22',9.25,6095772,'7c14e829b4a465bab7a02b529f1bca51130c08980ee66eafdd4404cc37889f53'],
 ['neon-21',0.27,6095508,'7b0b671df3261a1e204a9172b70c2746fee20f0d2e233469307c003fd7538640'],
 ['sodium-23',100.0,6494584,'05d69a040da63641d145853a25f27820e4f442a69a3bd31c2bf13629ec66d322'],
 ['magnesium-24',78.99,6892924,'a1fc0bfb30a106edd345faf4623137768e654b9e5b3ee7f59368ef05c7cf098c'],
 ['magnesium-26',11.01,6893444,'6032fcae6eb6f59ff46121d4f414c74894a44c98c23731a86251329cd4e0da15'],
 ['magnesium-25',10.0,6893184,'ce6ae9f27b053f761c578d9b85b1ede9684b13aa6cd8d52b2fc0c9fe93d8d4e1'],
 ['aluminum-27',100.0,7292012,'b3d7c766b48db246c40638ebbc1dac6aa598f6f3fb0d74c7c162d97a00c56b9b'],
 ['silicon-28',92.223,7690328,'c52b0bc002d2d30ff52842fc88f4fa079175aee75a6a0db1f89459fea66a8f48'],
 ['silicon-29',4.685,7690600,'2d0615affb5d471c40035dbd1c4ceabf1b50e534ececacdfeaf932ba27f814b6'],
];

// Z, default mass, orbital populations and central core/valence projections.
// The latter are analytical line integrals of the GLB Slater orbital products,
// using ∫₀∞ xⁿ exp(−ax) dx = n! / aⁿ⁺¹, independent of the renderer’s grid.
const elements={
 nitrogen:[7,14,[2,2,3],4.085369279,.307306612],
 oxygen:[8,16,[2,2,4],4.710292225,.406998800],
 fluorine:[9,19,[2,2,5],5.334659726,.519343675],
 neon:[10,20,[2,2,6],5.958661343,.644513076],
 sodium:[11,23,[2,2,6,1],7.365979373,.005764758],
 magnesium:[12,24,[2,2,6,2],8.133863470,.020917160],
 aluminum:[13,27,[2,2,6,2,1],8.904701437,.037089968],
 silicon:[14,28,[2,2,6,2,2],9.677392001,.056821651],
};
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const pad=n=>String(n).padStart(3,'0');

test('Atoms group by element, retain isotope-specific links and open on the documented default',()=>{
 for(const [name,[z,primary]] of Object.entries(elements)){
  const group=groups.find(item=>item.number===z);
  assert.equal(group.primary.id,name+'-'+primary);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+group.primary.id);
  const masses=group.models.map(item=>item.viewProfile.atomicViews.atom.mass);
  assert.deepEqual(masses,[...new Set(masses)].sort((a,b)=>a-b));
 }
});

for(const [id,percent,size,sha] of batch){
 const [name,massText]=id.split('-'),mass=Number(massText);
 const [z,primary,populations,coreAtZero,valenceAtZero]=elements[name];
 const asset=PUBLIC_STUDIO_MODELS.find(item=>item.id===id);
 test(id+' matches the approved model, poster, CDN key and isotope metadata',()=>{
  assert.ok(asset);
  assert.deepEqual([asset.taxonomy.collection,asset.taxonomy.subcollection,asset.taxonomy.scale],['molecules','Atoms','atomic']);
  const {atom,initial,sourceSHA256}=asset.viewProfile.atomicViews;
  assert.equal(initial,'rho');
  assert.deepEqual([atom.number,atom.mass,atom.charge,atom.status,atom.key],
   [z,mass,0,'Stable','NAS.ATOM.Z'+pad(z)+'.A'+pad(mass)+'.q0']);
  assert.ok(Math.abs(atom.percent-percent)<1e-9);
  assert.equal(atom.composition.defaultMass,primary);
  assert.equal(isotopeSummary(atom).primary,mass===primary);
  assert.equal(publicStudioMetadata(id).alternates.canonical,route+id);
  const path='/studio/anatomy/nas/'+id+'-'+sha.slice(0,16)+'.glb';
  assert.equal(asset.deliveryURL,path);
  assert.deepEqual([asset.sourceSHA256,sourceSHA256,asset.bytes],[sha,sha,size]);
  const bytes=read(path);
  assert.equal(bytes.length,size);
  assert.equal(hash(bytes),sha);
  const poster=asset.thumbnailURL,posterSHA=hash(read(poster));
  const key='models/'+id+'/'+sha+'/web.glb';
  const ledger=JSON.parse(readFileSync(new URL('../studio-pairs/'+id+'.json',import.meta.url)));
  assert.deepEqual(ledger.at(-1),{id,sha,bytes:size,posterSHA,path,poster,key});
  const page=new URL(route+id),url=new URL(path,page);
  assert.equal(approvedCdnEntry(asset,url,page)?.key,key);
  assert.equal(approvedCdnEntry({...asset,publicationApproved:false},url,page),null);
  assert.equal(approvedCdnEntry({...asset,sourceSHA256:'0'.repeat(64)},url,page),null);
 });

 test(id+' renders four matching layers and the correct core and valence populations',async t=>{
  const bytes=read(asset.deliveryURL);
  const model=await parseModel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),asset);
  t.after(()=>disposeModel(model));
  const views=atomicViews(asset,model);
  const ids=['rho','iso90','bohr','nucleus'];
  assert.deepEqual(views.map(view=>view.id),ids);
  assert.deepEqual(views.filter(view=>view.particles).map(view=>view.id),['bohr']);
  for(const view of views){
   assert.deepEqual(view.hidden,ids.filter(other=>other!==view.id));
   assert.equal(atomicOrbit(model,view.id).up.y,1);
  }
  const source=model.userData.atomicSource;
  const {atom}=asset.viewProfile.atomicViews;
  assert.equal(source.isotopeID,atom.key);
  assert.equal(source.defaultIsotope,mass===primary);
  const [low,high]=source.terrestrialInterval;
  if(low<high)assert.deepEqual(atom.composition.range,[low,high].map(v=>Number((100*v).toFixed(6))));
  else assert.ok(!atom.composition.range,'A point value is not a terrestrial range');
  for(const layer of ['bohr','nucleus']){
   const {children}=model.getObjectByName(layer);
   assert.deepEqual(['proton','neutron','electron'].map(type=>children.filter(n=>n.name.includes(type)).length),
    [z,mass-z,layer==='bohr'?z:0]);
  }
  const perElectron=32768,core=z>=11?10:2;
  const samples=model.getObjectByName('samples').geometry;
  assert.equal(samples.attributes.position.count,z*perElectron);
  let first=0;
  assert.deepEqual(source.sampleRanges,populations.map((n,i)=>{
   const range={orbital:['1s','2s','2p','3s','3p'][i],first,count:n*perElectron};
   first+=range.count;
   return range;
  }));
  const density=model.getObjectByName('rho').children.find(node=>node.userData.orbitalDensity);
  const {band,column}=density.material.uniforms;
  const {width,height,data}=column.value.image;
  assert.equal(height,3);
  // The discrete projection's midpoint error is below 0.1% for all eight elements.
  assert.ok(Math.abs(data[width]/coreAtZero-1)<.001);
  assert.ok(Math.abs(data[2*width]/valenceAtZero-1)<.001);
  assert.ok(Math.abs(data[0]-data[width]-data[2*width])<2e-6);
  for(const [mode,row,start,count] of [['core',1,0,core],['outer',2,core,z-core],['total',0,0,z]]){
   assert.equal(setOrbitalBand(model,mode),true);
   assert.equal(band.value,row);
   assert.deepEqual(samples.drawRange,{start:start*perElectron,count:count*perElectron});
  }
  assert.equal(setOrbitalBand(model,'unknown'),false);
  assert.deepEqual(samples.drawRange,{start:0,count:z*perElectron});
  const inside=populations.reduce((sum,n,i)=>sum+n*source.probabilitiesInside90[i],0);
  assert.ok(Math.abs(inside-.9*z)<1e-6);
  const boundary=model.getObjectByName('boundary').geometry;
  boundary.computeBoundingSphere();
  assert.ok(Math.abs(boundary.boundingSphere.radius*source.bohrRadiusPm-source.r90Pm)<.005);

  // Keep the marker name and outer layer, but break its direct parent.
  // Silicon-29 exercises neutron O beyond the original seven-marker limit.
  for(const [prefix,count] of [['electron',z],['proton',z],['neutron',mass-z],['schematic-neutron',mass-z]]){
   const node=model.getObjectByName(prefix+String.fromCharCode(64+count)),parent=node.parent;
   parent.children.find(other=>other!==node).add(node);
   assert.throws(()=>atomicViews(asset,model),/isotope/,prefix);
   parent.add(node);
  }
  assert.doesNotThrow(()=>atomicViews(asset,model));
  source.massNumber=mass+1;
  assert.throws(()=>atomicViews(asset,model),/isotope/);
 });
}

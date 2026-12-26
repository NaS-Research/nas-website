import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,elementGroups,isotopeSummary,resolveAtom,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {filterStudioModels} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

// Approved public derivatives in release order: ID, representative %, bytes, SHA-256.
const batch=[
 ['silicon-30',3.092,7690836,'b3beeddbb6b2308ecc172ef3a80fb5f25ee81c6395aa295a16a77a09195ed05f'],
 ['phosphorus-31',100.0,8089148,'c69894b99f4b1c34de32e88fa69daf7c2ca4d70d5fdbca169ba01d19da4ed95f'],
 ['sulfur-32',94.99,8487432,'22543204aa8b9021328e12421e7a56bd9ef19fe0ef441ade9742a74b594f8b11'],
 ['sulfur-34',4.25,8487992,'c0e0212fbbfd919fdce55300f8012e975645e8af0960cb584b297f7dc5989caa'],
 ['sulfur-33',0.75,8487700,'ac8852ad04d4dea3731d5ebad82faa605626fc20d6f72f26eab74f89298c7541'],
 ['sulfur-36',null,8488516,'2142dc5026406afb6b1ef5018e514a40b7a4c234784f4394f3f6b02939ee7731'],
 ['chlorine-35',75.76,8886276,'1fd852680eadb963c0f0fd333e201a18f09a36c18e07ebc0f9f73329b9cb4139'],
 ['chlorine-37',24.24,8886780,'9374486061368ea80b9908e8fab1bc09265f7f27f1de0dab1f3e604e1fcafcab'],
 ['argon-40',99.6035,9285584,'99e5c8554966daad4f49357c02483912c3b3b444a1acf4c9e6df2b24cb56cf78'],
 ['argon-36',0.3336,9284544,'f9b74a12cab94f9e3b97e04d497eb07dea6b9b99a8b920c3156c5196c29702cb'],
 ['argon-38',0.0629,9285048,'df169b5a79f3ff29e3b5a2006c5ab678a67d559dfae8507a0f0281e878ef688e'],
 ['potassium-39',93.2581,9684192,'062dfc19d76d8023538f4f453ccd97d68c223ecd6303c2a08d27668afd9c9216'],
 ['potassium-41',6.7302,9684748,'ecf9081abc16523a02714335f39927a8bfa2e27837e219b2be03bc0fdd1cdeb3'],
 ['potassium-40',0.0117,9684492,'c7491fbcf04bdfeb6b27c1f93ab1252fa07df1816b4bc6d722e8902531907965'],
 ['calcium-40',96.941,10082516,'b89a5256e3de1fe2d8eaf4a21148e6e5cc09b4f0b4bd95973abf26bcbd3d181e'],
];
// Z, default mass, orbital populations and central core/valence projections.
// The latter are analytical line integrals of the GLB Slater orbital products,
// using ∫₀∞ xⁿ exp(−ax) dx = n! / aⁿ⁺¹, independent of the renderer’s grid.
const elements={
 silicon:[14,28,[2,2,6,2,2],9.677392001,.056821651],
 phosphorus:[15,31,[2,2,6,2,3],10.451481712,.080351893],
 sulfur:[16,32,[2,2,6,2,4],11.226673667,.107795661],
 chlorine:[17,35,[2,2,6,2,5],12.002539628,.139258043],
 argon:[18,40,[2,2,6,2,6],12.779817082,.173926954],
 potassium:[19,39,[2,2,6,2,6,1],13.770800291,.002473505],
 calcium:[20,40,[2,2,6,2,6,2],14.589947047,.008515335],
};
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const pad=n=>String(n).padStart(3,'0');

const matches=(query,scale)=>filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules',scale,query});

test('The first twenty elements retain their reviewed isotope defaults as the shelf grows',()=>{
 assert.deepEqual(groups.slice(0,20).map(g=>g.number),Array.from({length:20},(_,i)=>i+1));
 assert.ok(groups.slice(0,20).flatMap(g=>g.models).length>=43);
 for(const [name,[z,primary]] of Object.entries(elements)){
  const group=groups.find(item=>item.number===z);
  assert.equal(group.primary.id,name+'-'+primary);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,name),group.primary.id);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+group.primary.id);
  const masses=group.models.map(item=>item.viewProfile.atomicViews.atom.mass);
  assert.deepEqual(masses,[...new Set(masses)].sort((a,b)=>a-b));
 }
});

test('Calcium-40 and the existing calcium ion retain different viewer URLs and scale filters',()=>{
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'calcium-ion'),null);
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'calcium-40'),'calcium-40');
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'calcium-999'),false);
 const [ion]=matches('calcium ion','molecular');
 assert.equal(ion.id,'calcium-ion');
 assert.equal(ion.taxonomy.subcollection,'Ions');
 assert.equal(ion.viewProfile?.atomicViews,undefined);
 assert.equal(publicStudioMetadata(ion.id).alternates.canonical,route+'calcium-ion');
 const neutral=matches('calcium','atomic').map(m=>m.id);
 assert.ok(neutral.includes('calcium-40'));
 assert.ok(neutral.every(id=>/^calcium-[0-9]+$/.test(id)));
 assert.deepEqual(matches('calcium-40','molecular'),[]);
});

test('Filtering to radioactive potassium-40 does not make it the default isotope',()=>{
 const [filtered]=elementGroups(matches('potassium-40','atomic'),{filtered:true});
 assert.deepEqual(filtered.models.map(m=>m.id),['potassium-40']);
 assert.equal(filtered.primary,undefined);
 const spec=filtered.models[0].viewProfile.atomicViews;
 assert.equal(spec.atom.status,'Radioactive');
 const summary=isotopeSummary(spec.atom);
 assert.equal(summary.badge,null);
 assert.match(summary.detail,/0\.0117%/);
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'potassium'),'potassium-39');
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
   [z,mass,0,id==='potassium-40'?'Radioactive':'Stable','NAS.ATOM.Z'+pad(z)+'.A'+pad(mass)+'.q0']);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,id),id);
  assert.deepEqual(matches(id,'atomic').map(item=>item.id),[id]);
  if(id==='sulfur-36'){
   // The rounded nominal value lies outside the reported terrestrial interval.
   assert.equal(atom.percent,null);
   assert.equal(atom.composition.intervalOnly,true);
   assert.deepEqual(atom.composition.range,[.0129,.0187]);
   assert.match(isotopeSummary(atom).detail,/0\.0129–0\.0187%/);
   assert.doesNotMatch(isotopeSummary(atom).detail,/0\.01%/);
  }else{
   assert.ok(Number.isFinite(atom.percent)&&Math.abs(atom.percent-percent)<1e-9);
  }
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
  assert.equal(source.stable,id!=='potassium-40');
  const [low,high]=source.terrestrialInterval;
  if(low<high)assert.deepEqual(atom.composition.range,[low,high].map(v=>Number((100*v).toFixed(6))));
  else assert.ok(!atom.composition.range,'A point value is not a terrestrial range');
  for(const layer of ['bohr','nucleus']){
   const {children}=model.getObjectByName(layer);
   assert.deepEqual(['proton','neutron','electron'].map(type=>children.filter(n=>n.name.includes(type)).length),
    [z,mass-z,layer==='bohr'?z:0]);
  }
  const perElectron=32768,core=z>=19?18:10;
  // Count authored Bohr markers at each radius, independently of the metadata.
  const shells=new Map();
  for(const marker of model.getObjectByName('bohr').children.filter(n=>n.name.startsWith('electron'))){
   const radius=Number(marker.position.length().toFixed(3));
   shells.set(radius,(shells.get(radius)??0)+1);
  }
  const counts=[...shells.keys()].sort((a,b)=>a-b).map(r=>shells.get(r));
  assert.deepEqual(counts,z>=19?[2,8,8,z-18]:[2,8,z-10]);
  const {coreLabel,valenceLabel,layers}=asset.viewProfile.atomicViews;
  if(z>=19){
   assert.equal(coreLabel,'1s–3p · Core');
   assert.equal(valenceLabel,'4s · Valence');
   assert.match(layers.rho.bandNotes.outer,/4s/);
  }else{
   assert.match(coreLabel,/2p/);
   assert.match(valenceLabel,/3s.*3p/);
  }
  const samples=model.getObjectByName('samples').geometry;
  assert.equal(samples.attributes.position.count,z*perElectron);
  let first=0;
  assert.deepEqual(source.sampleRanges,populations.map((n,i)=>{
   const range={orbital:['1s','2s','2p','3s','3p','4s'][i],first,count:n*perElectron};
   first+=range.count;
   return range;
  }));
  const density=model.getObjectByName('rho').children.find(node=>node.userData.orbitalDensity);
  const {band,column}=density.material.uniforms;
  const {width,height,data}=column.value.image;
  assert.equal(height,3);
  // The discrete projection's midpoint error is below 0.1% for all seven elements.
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

  // Keep the name and layer but move the last marker away from its required parent.
  const neutron=model.getObjectByName('neutron'+String.fromCharCode(64+mass-z));
  const nucleus=model.getObjectByName('nucleus');
  assert.equal(neutron.parent,nucleus);
  model.getObjectByName('protonA').add(neutron);
  assert.throws(()=>atomicViews(asset,model),/isotope/);
  nucleus.add(neutron);
  assert.doesNotThrow(()=>atomicViews(asset,model));
  source.stable=!source.stable;
  assert.throws(()=>atomicViews(asset,model),/isotope/);
 });
}

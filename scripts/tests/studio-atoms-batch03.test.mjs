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

import records from '../../src/lib/anatomy-studio/model-information-records.mjs';

// Approved neutral derivatives in release order, with representative percentages.
const batch=[
 ['calcium-44',2.086,10083580,'36d16f3ad517b590844437d8c8f0a28511ba4889b233f759bb76920d7ed4455f'],
 ['calcium-42',0.647,10083060,'d2cb643198ef8f04f7f3eae975e8b01e0da3d7ed4689fe74c07e2ed64274c865'],
 ['calcium-48',0.187,10084672,'fb8143b395adf1d18276697621e94b4377c3fa470fbe8a15b1df43ebcf4faf8d'],
 ['calcium-43',0.135,10083300,'4627e0ed1f8978223b49dd57dc183772411f407356e3d6fd6f658a327e494dc0'],
 ['calcium-46',0.004,10084132,'6ec173dd5fb72e83089044d599c212bbb278588e656f3b57bf9a13319fc8bcdc'],
 ['scandium-45',100,10482352,'73bd1cc920c67517138cfe7cbecfeb7abac7f983de2423b679a20fcb73dcd641'],
 ['titanium-48',73.72,10881228,'f94da2b22ebeb062c9fe873634459bf9c0aa07fccbeabff2b64b56fbfd1be587'],
 ['titanium-46',8.25,10880676,'e31bbd2121cf76d5ac0c70ee63fec0f3873b7100cdf22508c9a0c1f1b4926255'],
 ['titanium-47',7.44,10880956,'83d58a91192c230b2d4a38fb9827bcba7055b588ce1db349e1a9ec20133c2096'],
 ['titanium-49',5.41,10881484,'eeb98fff1acabb010b959e93ef24c6df5287a46ea0aa933e5cabe265c4b1bee0'],
 ['titanium-50',5.18,10881756,'4bd503a729e515f235a5f1af752833d244c855806bb81c42f598c62e68502ff6'],
 ['vanadium-51',99.75,11280056,'e55cbb4c01fe7b3c301f4f643b53fa0df9482fae195a550520db588183b0996d'],
 ['vanadium-50',0.25,11279776,'27cbea75c1f113464b999b250b57e3cc4045d5419abc01eaa1c58fa964c7a228'],
 ['chromium-52',83.789,11678404,'36171769f53aefca34f3774e28d62612720ec2b6cd397dfbd401a0bc4d7199ff'],
 ['chromium-53',9.501,11678700,'7a81a94b7acdb4726538eaf0f31d6e05a3fcc3c20d392164e3f38614dce2a8d1'],
];
// Atomic number, default mass, 4s and 3d populations in the GLB's actual sample
// order, then core and valence projections at the centre. The last two columns
// independently integrate Slater products using ∫₀∞ xⁿ exp(−ax) dx = n! / aⁿ⁺¹.
const elements={
 calcium:  [20,40,2,0,14.5899470473,.0085153354],
 scandium: [21,45,2,1,15.4018437968,.0160698017],
 titanium: [22,48,2,2,16.2123008585,.0261717328],
 vanadium: [23,51,2,3,17.0224474886,.0384746287],
 chromium: [24,52,1,5,17.8269252960,.0516505032],
};
const radioactive=new Set(['calcium-48','vanadium-50']);
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const info=new Map(records);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const matches=(query,scale)=>filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules',scale,query});
const pad=n=>String(n).padStart(3,'0');

test('Calcium through chromium retain distinct element defaults and exact isotope routes',()=>{
 for(const [name,[z,mass]] of Object.entries(elements)){
  const id=name+'-'+mass;
  assert.equal(groups.find(g=>g.number===z).primary.id,id);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,name),id);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+id);
 }
 assert.deepEqual(matches('calcium','atomic').map(m=>m.id).sort(),
  [40,42,43,44,46,48].map(mass=>'calcium-'+mass));
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'calcium-ion'),null);
 assert.deepEqual(matches('calcium ion','molecular').map(m=>m.id),['calcium-ion']);
 assert.equal(publicStudioMetadata('calcium-ion').alternates.canonical,route+'calcium-ion');
});

test('Calcium-48 and vanadium-50 are naturally radioactive without becoming defaults in filtered results',()=>{
 for(const id of radioactive){
  const [group]=elementGroups(matches(id,'atomic'),{filtered:true});
  assert.deepEqual(group.models.map(m=>m.id),[id]);
  assert.equal(group.primary,undefined);
  const {atom}=group.models[0].viewProfile.atomicViews;
  assert.equal(atom.status,'Radioactive');
  assert.equal(isotopeSummary(atom).badge,null);
  assert.match(info.get(id).observed,/radioactive/i);
 }
});

function checkBands(model,spec,source,element){
 const [z,,s,d,core,outer]=elements[element];
 const populations=[2,2,6,2,6,s,...(d?[d]:[])];
 const orbitals=['1s','2s','2p','3s','3p','4s','3d'].slice(0,populations.length);
 assert.deepEqual(source.basisColumns,['n','zeta',...orbitals.map(o=>'c_'+o)]);
 const perElectron=32768;
 let first=0;
 assert.deepEqual(source.sampleRanges,populations.map((n,i)=>{
  const range={orbital:orbitals[i],first,count:n*perElectron};
  first+=range.count;
  return range;
 }));
 const inside=populations.reduce((sum,n,i)=>sum+n*source.probabilitiesInside90[i],0);
 assert.ok(Math.abs(inside-.9*z)<1e-6);
 assert.equal(spec.coreLabel,'1s–3p · Core');
 assert.equal(spec.valenceLabel,d?'3d + 4s · Valence':'4s · Valence');
 assert.match(spec.layers.rho.bandNotes.outer,/4s/);
 if(d)assert.match(spec.layers.rho.bandNotes.outer,/3d/);
 const {band,column}=model.getObjectByName(element+'Density').material.uniforms;
 const {data,width,height}=column.value.image;
 assert.equal(height,3);
 assert.ok(Math.abs(data[width]/core-1)<.001);
 assert.ok(Math.abs(data[2*width]/outer-1)<.001);
 assert.ok(Math.abs(data[0]-data[width]-data[2*width])<2e-6);
 const samples=model.getObjectByName('samples').geometry;
 assert.equal(samples.attributes.position.count,z*perElectron);
 for(const [mode,row,start,n] of [['outer',2,18,s+d],['core',1,0,18],['total',0,0,z]]){
  assert.equal(setOrbitalBand(model,mode),true);
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start:start*perElectron,count:n*perElectron});
 }
}

function checkMarkers(asset,model,z,mass,s,d){
 const bohr=model.getObjectByName('bohr'),nucleus=model.getObjectByName('nucleus');
 const shells=new Map();
 for(const marker of bohr.children.filter(n=>n.name.startsWith('electron'))){
  const radius=Number(marker.position.length().toFixed(3));
  shells.set(radius,(shells.get(radius)??0)+1);
 }
 const counts=[...shells.keys()].sort((a,b)=>a-b).map(r=>shells.get(r));
 // Cr has 13 electrons in shell three and one in shell four, but six in Valence.
 assert.deepEqual(counts,[2,8,8+d,s]);
 const neutrons=mass-z;
 const suffix=neutrons>26?'A'+String.fromCharCode(64+neutrons-26):String.fromCharCode(64+neutrons);
 for(const layer of [bohr,nucleus]){
  assert.deepEqual(['proton','neutron','electron'].map(type=>layer.children.filter(n=>n.name.includes(type)).length),
   [z,neutrons,layer===bohr?z:0]);
  // Beyond Z, AA, AB and AC must be checked in both schematic and nuclear layers.
  const last=model.getObjectByName((layer===bohr?'schematic-':'')+'neutron'+suffix);
  assert.equal(last.parent,layer);
  model.getObjectByName('protonA').add(last);
  assert.throws(()=>atomicViews(asset,model),/isotope/);
  layer.add(last);
  assert.doesNotThrow(()=>atomicViews(asset,model));
 }
}

for(const [id,percent,size,sha] of batch){
 const [name,massText]=id.split('-'),mass=Number(massText);
 const [z,primary,s,d]=elements[name];
 const asset=PUBLIC_STUDIO_MODELS.find(m=>m.id===id);
 test(id+' uses the approved neutral isotope, paired poster and public delivery key',()=>{
  assert.ok(asset);
  const {atom,initial,sourceSHA256}=asset.viewProfile.atomicViews;
  assert.equal(initial,'rho');
  assert.deepEqual([asset.taxonomy.collection,asset.taxonomy.subcollection,asset.taxonomy.scale],['molecules','Atoms','atomic']);
  assert.deepEqual([atom.number,atom.mass,atom.charge,atom.status,atom.key],
   [z,mass,0,radioactive.has(id)?'Radioactive':'Stable','NAS.ATOM.Z'+pad(z)+'.A'+pad(mass)+'.q0']);
  assert.equal(atom.composition.defaultMass,primary);
  assert.equal(isotopeSummary(atom).primary,mass===primary);
  assert.ok(Number.isFinite(atom.percent)&&Math.abs(atom.percent-percent)<1e-9);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,id),id);
  assert.deepEqual(matches(id,'atomic').map(m=>m.id),[id]);
  assert.equal(publicStudioMetadata(id).alternates.canonical,route+id);
  const path='/studio/anatomy/nas/'+id+'-'+sha.slice(0,16)+'.glb';
  assert.deepEqual([asset.deliveryURL,asset.sourceSHA256,sourceSHA256,asset.bytes],[path,sha,sha,size]);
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
 });

 test(id+' preserves four views, shell geometry and the full valence projection',async t=>{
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
  const spec=asset.viewProfile.atomicViews,source=model.userData.atomicSource;
  assert.equal(source.isotopeID,spec.atom.key);
  assert.equal(source.defaultIsotope,mass===primary);
  assert.equal(source.stable,!radioactive.has(id));
  assert.ok(source.groundState.startsWith(info.get(id).subtitle.split(' · ').at(-1)+' '));
  if(id==='vanadium-50'){
   assert.equal(source.nuclearChargeRmsFm,null);
   assert.equal(source.iaeaEvaluatedRmsFm,null);
   // The 90% electron-density radius in pm is unrelated to nuclear charge radius.
   const display=JSON.stringify([spec,asset.studioInfo,info.get(id)]);
   assert.doesNotMatch(display,/\d(?:\(\d+\))?\s*(?:fm\b|femtomet)/i);
   assert.ok(spec.atom.nuclearChargeRmsFm==null&&spec.atom.iaeaEvaluatedRmsFm==null);
  }
  checkBands(model,spec,source,name);
  checkMarkers(asset,model,z,mass,s,d);
  source.stable=!source.stable;
  assert.throws(()=>atomicViews(asset,model),/isotope/);
 });
}

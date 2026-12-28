import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews,elementGroups,isotopeSummary,resolveAtom,setOrbitalBand} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {filterStudioModels} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import {projectOrbitalDensity} from '../../src/lib/anatomy-studio/lithium-density.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {disposeModel,parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';
import {publicStudioMetadata,publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {atomSections,PERIODIC_TABLE} from '../../src/lib/anatomy-studio/periodic-table.mjs';
import records from '../../src/lib/anatomy-studio/model-information-records.mjs';

// NIST representative abundance, pinned size and SHA-256 of the web GLB.
const additions=[
 ['ruthenium-101',17.06,19654328,'346cc71d948e4f2099b9e0d85d96ad4020cf7b27d7fe9c3950ea2cb7c980f2f4'],
 ['ruthenium-99',12.76,19653808,'4923bf5c0f12b9e11fa1536955d5afb39ecb70b38e84d9dbfd4144b07ab801f5'],
 ['ruthenium-100',12.6,19654064,'fee1bc3d0fd9b795a6f3dbdf7ffe79f0307e8edb6c560457ae68343436dd9175'],
 ['ruthenium-96',5.54,19652984,'6fcb369a515f531365c9c0880e1f6dc03134fcd55a1e95feb6cbf68311426f66'],
 ['ruthenium-98',1.87,19653516,'ed72f1d05dd1c99a84782d3125020700eda1deaa346bb6ed379e782632b61e2f'],
 ['rhodium-103',100.0,20053176,'31feb9fcf4d2e9390b45b00888ae604cd08dc956ec656cde304ddee20d3d7290'],
 ['palladium-106',27.33,20451444,'8e9fb43b447ad2277f87a4ab1bcdd0ed0f68434ee0445d62b1ba76568969fd02'],
 ['palladium-108',26.46,20451936,'05f13d967b83186945194999cbca20919c402f17c3fdcf2f40d35fc9bdb6d797'],
 ['palladium-105',22.33,20451160,'57fd6f703afe0cba89478c95c1459aa6cd3ee2fb068dc96e3b4f93c78753c0d9'],
 ['palladium-110',11.72,20452452,'83b7087333bcf355c3eae276b154907a59ae535fcea39223a90a7727071988cc'],
 ['palladium-104',11.14,20450896,'3c4bbf5c1cdf97484b29f57980a6b21c6fbf76b8e859b7927fa36b914bf07900'],
 ['palladium-102',1.02,20450336,'837b5ae172f6bc56af00610e3cc2eeaf8d1af3de0c1b56b9265f993f0921f2ea'],
 ['silver-107',51.839,20850404,'8e6f34f3493f1e8fa0d8defa85296e10ddbae0bbf95be37d135496ae96c93731'],
 ['silver-109',48.161,20850904,'72fa1caf50494fe7f68019863fc1ec7ede53f833899fb6775c983e64b848aacd'],
 ['cadmium-114',28.73,21250292,'e63689840a3b51c6dd3a0453830b3753592763230209a43fab6a6625fcf60cb3'],
 ['cadmium-112',24.13,21249760,'bddda19d43d1613e8bb1cdff2a81ce2fc2cda4cf34013ff922471ceffbb7ff79'],
 ['cadmium-111',12.8,21249508,'6bbb864bd632ccba8c415377c93f2328034858a228631638ba1c2648a2e79dd5'],
];
// Z, default, occupied shells, projected central density of the Kr core and valence.
const elements={
 ruthenium:[44,102,[2,8,18,15,1],34.8715132116,.0354947372],
 rhodium:[45,103,[2,8,18,16,1],35.7323020824,.0441216681],
 palladium:[46,106,[2,8,18,18],36.5916126726,.0525762798],
 silver:[47,107,[2,8,18,18,1],37.4546400632,.0639383480],
 cadmium:[48,114,[2,8,18,18,2],38.3189481735,.0769176040],
};
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const info=new Map(records);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const matches=(query,scale)=>filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules',scale,query});
const pad=n=>String(n).padStart(3,'0');

test('All four periodic groupings preserve every available isotope and its element default',()=>{
 const ids=collection=>collection.flatMap(group=>group.models.map(m=>m.id)).sort();
 const all=ids(groups);
 assert.equal(all.length,new Set(all).size);
 assert.equal(PERIODIC_TABLE.length,118);
 for(const mode of ['family','period','group','block']){
  const sections=atomSections(groups,mode);
  assert.deepEqual(ids(sections.flatMap(s=>s.groups)),all);
  for(const s of sections)assert.equal(s.count,ids(s.groups).length);
 }
 for(const [name,[z,primary]] of Object.entries(elements)){
  const group=groups.find(g=>g.number===z);
  assert.equal(PERIODIC_TABLE[z-1].period,5);
  assert.equal(group.primary.id,name+'-'+primary);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,name),group.primary.id);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+group.primary.id);
  assert.deepEqual(group.models.filter(m=>isotopeSummary(m.viewProfile.atomicViews.atom).primary).map(m=>m.id),[group.primary.id]);
  assert.deepEqual(matches(name,'atomic').map(m=>m.id).sort(),ids([group]));
 }
});

function checkBands(model,spec,source,name){
 const [z,,shells,core,outer]=elements[name];
 const basis=['1s','2s','2p','3s','3p','4s','3d','4p',...(z===46?[]:['5s']),'4d'];
 const electrons={'1s':2,'2s':2,'2p':6,'3s':2,'3p':6,'4s':2,'3d':10,'4p':6,'5s':shells[4]??0,'4d':shells[3]-8};
 const nCore=36,element=name;
 assert.equal(source.period,5);
 assert.equal(source.filterCoreElectrons,nCore);
 assert.deepEqual(source.basisOrder,basis);
 const bad=source.sampleRanges.map(r=>({...r}));
 bad.at(-1).orbital='5s';
 assert.throws(()=>projectOrbitalDensity({...source,sampleRanges:bad}),/orbital density/);
 const columns=[...source.basisColumns];
 columns[columns.length-1]='c_5s';
 assert.throws(()=>projectOrbitalDensity({...source,basisColumns:columns}),/orbital density/);
 assert.deepEqual(source.basisColumns,['n','zeta',...basis.map(o=>'c_'+o)]);
 // The 90% integral follows the coefficient order. Starting at Ga the
 // GLB point ranges instead put the full 3d subshell before 4s.
 const inside=basis.reduce((sum,o,i)=>sum+electrons[o]*source.probabilitiesInside90[i],0);
 assert.ok(Math.abs(inside-.9*z)<1e-6);
 const orbitals=[...basis];
 orbitals.splice(5,2,'3d','4s');
 const perElectron=32768;
 let first=0;
 assert.deepEqual(source.sampleRanges,orbitals.map(orbital=>{
  const range={orbital,first,count:electrons[orbital]*perElectron};
  first+=range.count;
  return range;
 }));
 const valence=z===46?'4d':'4d + 5s';
 assert.equal(spec.coreLabel,'1s–4p · Core');
 assert.equal(spec.layerHeights.bohr,z===46?9.8:11.7);
 if(z===46){
  assert.doesNotMatch(source.groundState,/5s/);
  assert.match(spec.layers.bohr.note,/2, 8, 18 and 18[.]/);
  assert.match(spec.layers.rho.bandNotes.outer,/fifth shell is empty/);
 }
 assert.equal(spec.valenceLabel,valence+' · Valence');
 for(const o of valence.split(' + '))assert.ok(spec.layers.rho.bandNotes.outer.includes(o));
 assert.deepEqual(['rho','iso90','bohr','nucleus'].map(id=>spec.layers[id].label),
  ['Electron Cloud','Probability Surface','Bohr Model','Nucleus']);
 assert.match(spec.layers.iso90.note,/90%/);
 assert.ok(spec.layers.bohr.note.includes(shells.slice(0,-1).join(', ')+' and '+shells.at(-1)));
 const {band,column}=model.getObjectByName(element+'Density').material.uniforms;
 const {data,width,height}=column.value.image;
 assert.equal(height,3);
 assert.ok(Math.abs(data[width]/core-1)<.001);
 assert.ok(Math.abs(data[2*width]/outer-1)<.001);
 // Each texture row is rounded separately. At total density >=32 the
 // spacing doubles, so allow one Float32 step at that magnitude.
 assert.ok(data instanceof Float32Array);
 const error=Math.abs(data[0]-data[width]-data[2*width]);
 assert.ok(error<=2**(Math.floor(Math.log2(data[0]))-23));
 const samples=model.getObjectByName('samples').geometry;
 assert.equal(samples.attributes.position.count,z*perElectron);
 for(const [mode,row,start,n] of [['outer',2,nCore,z-nCore],['core',1,0,nCore],['total',0,0,z]]){
  assert.equal(setOrbitalBand(model,mode),true);
  assert.equal(band.value,row);
  assert.deepEqual(samples.drawRange,{start:start*perElectron,count:n*perElectron});
 }
}

function checkMarkers(asset,model,z,mass,expected){
 const bohr=model.getObjectByName('bohr'),nucleus=model.getObjectByName('nucleus');
 const shells=new Map();
 for(const marker of bohr.children.filter(n=>n.name.startsWith('electron'))){
  const radius=Number(marker.position.length().toFixed(3));
  shells.set(radius,(shells.get(radius)??0)+1);
 }
 const counts=[...shells.keys()].sort((a,b)=>a-b).map(r=>shells.get(r));
 assert.deepEqual(counts,expected);
 const neutrons=mass-z;
 // The heaviest neutron counts continue after AZ with BA, BB, ...
 const suffix=n=>(n>26?String.fromCharCode(64+Math.floor((n-1)/26)):'')+String.fromCharCode(65+(n-1)%26);
 for(const layer of [bohr,nucleus]){
  assert.deepEqual(['proton','neutron','electron'].map(type=>layer.children.filter(n=>n.name.includes(type)).length),
   [z,neutrons,layer===bohr?z:0]);
  const prefix=layer===bohr?'schematic-':'';
  const markers=[prefix+'proton'+suffix(z),prefix+'neutron'+suffix(neutrons)];
  if(layer===bohr)markers.push('electron'+suffix(z));
  for(const name of markers){
   const last=model.getObjectByName(name);
   assert.ok(last.parent===layer);
   model.getObjectByName('protonA').add(last);
   assert.throws(()=>atomicViews(asset,model),/isotope/);
   layer.add(last);
  }
 }
 assert.doesNotThrow(()=>atomicViews(asset,model));
}

for(const [id,percent,size,sha] of additions){
 const [name,massText]=id.split('-'),mass=Number(massText);
 const [z,primary,shells]=elements[name];
 const stable=true;
 const asset=PUBLIC_STUDIO_MODELS.find(m=>m.id===id);
 test(id+' uses the approved neutral isotope, paired poster and public delivery key',()=>{
  assert.ok(asset);
  const {atom,initial,sourceSHA256}=asset.viewProfile.atomicViews;
  assert.equal(initial,'rho');
  assert.deepEqual([asset.taxonomy.collection,asset.taxonomy.subcollection,asset.taxonomy.scale],['molecules','Atoms','atomic']);
  assert.deepEqual([atom.number,atom.mass,atom.charge,atom.status,atom.key],
   [z,mass,0,stable?'Stable':'Radioactive','NAS.ATOM.Z'+pad(z)+'.A'+pad(mass)+'.q0']);
  assert.equal(atom.composition.defaultMass,primary);
  const summary=isotopeSummary(atom);
  assert.equal(summary.primary,mass===primary);
  assert.equal(summary.badge,mass!==primary?null:percent===100?'Only stable isotope':'Most abundant isotope');
  assert.equal(atom.percent,percent);
  assert.match(atom.composition.source,/nist[.]gov/);
  assert.equal(publicStudioSearchRecords.filter(item=>item.href==='/institute/3d-studio?model='+id).length,1);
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
  assert.equal(source.stable,stable);
  assert.equal(Number((parseFloat(source.fraction)*100).toFixed(6)),percent);
  assert.ok(spec.layers.iso90.note.includes(Number(source.r90Pm.toFixed(2))+' pm'));
  const details=info.get(id);
  assert.match(details.observed,stable?/\bstable\b/i:/radioactive/i);
  const fact=label=>details.facts.find(f=>f.label===label).value;
  assert.equal(fact('Nucleus'),z+' protons and '+(mass-z)+' neutrons');
  assert.equal(parseFloat(fact('Neutral atomic mass')),parseFloat(source.neutralMassDa));
  const core=source.filterCoreElectrons;
  assert.ok(fact('Ground state').includes(core+' core electrons and '+(z-core)+' valence electron'));
  assert.ok(source.groundState.startsWith(details.subtitle.split(' · ').at(-1)+' '));
  checkBands(model,spec,source,name);
  checkMarkers(asset,model,z,mass,shells);
  source.stable=!source.stable;
  assert.throws(()=>atomicViews(asset,model),/isotope/);
 });
}

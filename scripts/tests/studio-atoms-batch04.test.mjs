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
 ['chromium-50',4.345,11677892,'8aa35b6b4722e2cdc88404642f3caeebce768b1c72a7fe94719834ebc647c857'],
 ['chromium-54',2.365,11678992,'9e4cfcc19ac7a0e8ba662b4453b91859e748df3ca2dca7c58f6e9122b2c5e967'],
 ['manganese-55',100,12077236,'e3a92dbfefd64fa667c813f0057274cc8cf42b506bb86ab07a02d1ac3643be0b'],
 ['iron-56',91.754,12475560,'9748ef9cf404fd2a14d8e31ea36987cfe15e75e303a38644d8d87f802555a3f6'],
 ['iron-54',5.845,12475016,'d552e5773eba49ed2e0aa7e7a53154eb25a591c88aa6f4ca3ac822ad7d1f79e9'],
 ['iron-57',2.119,12475828,'e86d85454230839c32d5b9baf4cc9526987422a9ae00e4e409d28eb25640d36b'],
 ['iron-58',0.282,12476084,'99157b88b677f7513336e29241219caed5b6ee617fdeda788c0586dbc95e1725'],
 ['cobalt-59',100,12874428,'d8593cf482c0849928317e997c7e91af980fb517227488def161e945550c74cc'],
 ['nickel-58',68.077,13272268,'176ad4ab458bacc4cb333269d3c4bcbb38a4d978d80c4aa938baede98096ba6e'],
 ['nickel-60',26.223,13272768,'449e7d18d130413c8617da8041d2dbb4f6878600df9cd3e0356f617f3d21868d'],
 ['nickel-62',3.6346,13273308,'7aa8d5fdc85de129fe438cec2b82159f1ac0de9553f12a39ea19a19f4950db92'],
 ['nickel-61',1.1399,13273028,'3df6270834355e52a5f1798e24ea874f062ea3f0ccc03279c1ddea14119a40ba'],
 ['nickel-64',0.9255,13273884,'9cf98625efa5c8ca90c1913f322166a2951570f929abed97f1987fbefc490ae1'],
 ['copper-63',69.15,13671608,'4cb9367a9425b0122809d57be4c201a6ca76b849256c3304b069a0b4f1cbb312'],
 ['copper-65',30.85,13672164,'9e4bb30c8eef9a1fdd7b1292a2406b6cbd7f2b0c939aaa4ef178867189e0bdd0'],
];
// Atomic number, default mass, 4s then 3d populations in GLB sample order,
// and core and valence central projections calculated independently from the
// Slater coefficients using ∫₀∞ xⁿ exp(−ax) dx = n! / aⁿ⁺¹.
const elements={
 chromium:  [24,52,1, 5,17.8269252960,.0516505032],
 manganese: [25,55,2, 5,18.6419810627,.0696713163],
 iron:      [26,56,2, 6,19.4528881757,.0878041666],
 cobalt:    [27,59,2, 7,20.2633577883,.1082164842],
 nickel:    [28,58,2, 8,21.0737683501,.1307276238],
 copper:    [29,63,1,10,21.8788888236,.1527487593],
};
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const info=new Map(records);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const matches=(query,scale)=>filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules',scale,query});
const pad=n=>String(n).padStart(3,'0');

test('Chromium to copper have unique defaults even when the lightest isotope is different',()=>{
 for(const [name,[z,mass]] of Object.entries(elements)){
  const id=name+'-'+mass;
  const group=groups.find(g=>g.number===z);
  assert.equal(group.primary.id,id);
  assert.deepEqual(group.models.filter(m=>isotopeSummary(m.viewProfile.atomicViews.atom).primary).map(m=>m.id),[id]);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,name),id);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+id);
 }
 assert.deepEqual(matches('chromium','atomic').map(m=>m.id).sort(),
  ['chromium-50','chromium-52','chromium-53','chromium-54']);
});

test('Both copper isotopes count the filled 3d subshell in valence and only 4s in shell four',()=>{
 for(const id of ['copper-63','copper-65']){
  const [asset]=matches(id,'atomic');
  const {layers}=asset.viewProfile.atomicViews;
  assert.match(asset.studioInfo.subtitle,/3d¹⁰ 4s¹/);
  assert.match(layers.rho.note,/18 core electrons and 11 valence electrons/);
  assert.match(layers.rho.bandNotes.outer,/(?:10|ten) (?:electrons in 3d|3d electrons)/i);
  assert.match(layers.rho.bandNotes.outer,/(?:one|1) (?:4s electron|electron in 4s)/i);
  assert.match(layers.bohr.note,/2, 8, 18 and 1\b/);
 }
});

function checkBands(model,spec,source,element){
 const [z,,s,d,core,outer]=elements[element];
 const populations=[2,2,6,2,6,s,d];
 const orbitals=['1s','2s','2p','3s','3p','4s','3d'];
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
 assert.equal(spec.valenceLabel,'3d + 4s · Valence');
 assert.match(spec.layers.rho.bandNotes.outer,/4s/);
 assert.match(spec.layers.rho.bandNotes.outer,/3d/);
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
 // All 3d electrons contribute to the third shell, even for copper's full 3d subshell.
 assert.deepEqual(counts,[2,8,8+d,s]);
 const neutrons=mass-z;
 // Co, Ni and Cu need two-letter suffixes even for protons and electrons.
 const suffix=n=>n<=26?String.fromCharCode(64+n):'A'+String.fromCharCode(64+n-26);
 for(const layer of [bohr,nucleus]){
  assert.deepEqual(['proton','neutron','electron'].map(type=>layer.children.filter(n=>n.name.includes(type)).length),
   [z,neutrons,layer===bohr?z:0]);
  const prefix=layer===bohr?'schematic-':'';
  const markers=[prefix+'proton'+suffix(z),prefix+'neutron'+suffix(neutrons)];
  if(layer===bohr)markers.push('electron'+suffix(z));
  for(const name of markers){
   const last=model.getObjectByName(name);
   assert.equal(last.parent,layer);
   model.getObjectByName('protonA').add(last);
   assert.throws(()=>atomicViews(asset,model),/isotope/);
   layer.add(last);
  }
 }
 assert.doesNotThrow(()=>atomicViews(asset,model));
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
   [z,mass,0,'Stable','NAS.ATOM.Z'+pad(z)+'.A'+pad(mass)+'.q0']);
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
  assert.equal(source.stable,true);
  assert.ok(source.groundState.startsWith(info.get(id).subtitle.split(' · ').at(-1)+' '));
  checkBands(model,spec,source,name);
  checkMarkers(asset,model,z,mass,s,d);
  source.stable=!source.stable;
  assert.throws(()=>atomicViews(asset,model),/isotope/);
 });
}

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
import {publicStudioMetadata} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {atomSections} from '../../src/lib/anatomy-studio/periodic-table.mjs';
import records from '../../src/lib/anatomy-studio/model-information-records.mjs';

// Approved neutral derivatives in release order, with representative percentages.
const throughYBatch=[
 ['zinc-64',49.17,14070128,'7c8606e77d2afe2b4451fda86de6697b25490c94fb4e39d7eed67efe633e4e24'],
 ['zinc-66',27.73,14070680,'482b335f78db0c4c8ddae5f158745a89ba7f9743602548b9b3e8536ff33fa81c'],
 ['zinc-68',18.45,14071212,'a765f80006dd16840372812145e8f102da637f44799d6a43574b542ad70819d7'],
 ['zinc-67',4.04,14070952,'b1ae3663f3bc4e990e744be04dbe9c95e1b55c3ecff3b481c1b48ad3531dd79e'],
 ['zinc-70',0.61,14071780,'dc12ca22278cf7d1b946c67acdb632e5583ec6990a96925c1400b81799815417'],
 ['gallium-69',60.108,14470124,'6a45c0fca6145c604c195bd92ec37f583fc6a94a9d39dde3c485f6d72220aa2a'],
 ['gallium-71',39.892,14470644,'07bc7f06765ee90cf51f7c48b60ac8db1af843e7bc7173652ee40d5328bfa5cd'],
 ['germanium-74',36.5,14869504,'1bd53c5cc391b916382152ec36e68f2391196410f3c53e9f67cc8bff90e228a2'],
 ['germanium-72',27.45,14868916,'b89416ea4fbb006f068def4c123308404bdaa11d4b084c9a3f6c75192b1de105'],
 ['germanium-70',20.57,14868408,'8ddc72df85d95dc00e14a3caf2cd750e77e25ab61227c66707885c905185fb51'],
 ['germanium-73',7.75,14869220,'4522e39984138072cd321ce30f034bfb0a4f887ae84910af222255e6e5045f94'],
 ['germanium-76',7.73,14870008,'8eb1d26c57df01ae0894aa9811a700b7b5041552a8189e7b751fa123029dbd6a'],
 ['arsenic-75',100,15267780,'e3df6a50a685edea993a7e2ac267e1eaa54c8a6576cb3cfc1379f3b4fc6082e6'],
 ['selenium-80',49.61,15667240,'c857a5abd7fc6f500920247aa3290ba5271006a1448666d001cba6fc357f87f2'],
 ['selenium-78',23.77,15666680,'e1adca3365110d288121db977418024b240ff2fef86415c50a0d631fa06d6225'],
 ['selenium-76',9.37,15666132,'15f138d7552847692003131f0e067518be9c4df3b5b33a3d60414a9e06878b09'],
 ['selenium-82',8.73,15667728,'d3aea9236b628680017f2c56ae45646d8a4f1d5d4f07c3af767486918a453f2f'],
 ['selenium-77',7.63,15666160,'2208b99e56448b3bf09e66eb3c43b78b067f70cbff15431f61da67babbc561f9'],
 ['selenium-74',0.89,15665388,'88a9e406d4431034127460df082b9a68c18e18947ab5d0f99abca65982ef4d9b'],
 ['bromine-79',50.69,16064676,'5fcd2fb8face760f978343d6fd42ac536e481399b0dde8f3673374bd85322e8b'],
 ['bromine-81',49.31,16065280,'28d0ae213ec355f9b5175f1b8443dbaec9e42f28da270f93af51cfe171e63071'],
 ['krypton-84',56.987,16464136,'fa44bcf597f2b79dc5b502db7975c54a9af780521b6cc6723936f8034ddbd41d'],
 ['krypton-86',17.279,16464664,'e6aa3b60e935467fdff9f57f99a85c4ddd297b1622bdcf452dbf76cd078a9cf4'],
 ['krypton-82',11.593,16463584,'fc41e0ebc855487a7b63d771994db9dbcf1ee9d5aa175b30940ff565a5598803'],
 ['krypton-83',11.5,16463864,'017a5f59b2b2fdaec55b70a240787bfe7f5b3ab70fb280ba174492f36f37d0a0'],
 ['krypton-80',2.286,16463024,'99fabe0fcbf5c1dfed3dc5f6389148942694c2829cd3858039c9157ea0985cb2'],
 ['krypton-78',0.355,16462696,'e689999bd7a36087dc6131dfedd537d6f8f6efe0dbf4c766b4e2ab0b4e7078ba'],
 ['rubidium-85',72.17,16863252,'a4cb228a06a6ea08e99957cee8764af05cdfdff91dd40ee84d2c979e6150cd8c'],
 ['rubidium-87',27.83,16863744,'8a406fdd533e036ea4899e0171540375f03b7b8a690b2f5347954e5433190bee'],
 ['strontium-88',82.58,17262092,'d885b9835e89790a23d565bd076a52a0680c3406cc29c766d28d20d2ef5ad763'],
 ['strontium-86',9.86,17261524,'5a054846c61e1207210abe851a6008e37255926c4c357241bcbb1cea8c9c889e'],
 ['strontium-87',7,17261820,'8813e4e6cba34163db8045fc227a7a793a7dd4fdc38679e0b4d54ab7a835ba25'],
 ['strontium-84',0.56,17260976,'5504fbe51476cbdc81b67d13ddebec53d95341f479ca00e1afdd8077e5bdac5f'],
 ['yttrium-89',100,17660828,'067363a4cd15dabf7bb64297c014deff99a59e785dda172e88d3c2aa1c4ff0c1'],
];
const final16=[
 ['zirconium-90',51.45,18059212,'60bef36ff55eab8a0a23b4caa9193bf473e23abf2feea40ca75be6b0399d59d7'],
 ['zirconium-94',17.38,18060244,'3144952bd66285c8f324485820c733298d0776b52784dabfaa7deaf717ae3248'],
 ['zirconium-92',17.15,18059744,'76308cae118def44052f8a4272ddbdbf90b9446f8ac15185cf31cb72ea0daf43'],
 ['zirconium-91',11.22,18059468,'ccf6178586a2333e8b3842ac67a05c3d0538e1febfc10c17ede091bbfff3280b'],
 ['zirconium-96',2.8,18060808,'ad0b3ce3ec9691b473c4b11390cd0b9332b6dc5660de48aa900595516e17c5bb'],
 ['niobium-93',100,18458020,'59fa3fdf759c6b582fa42dd052bf595cea6c7242c8a2d22f0fc221f8cf145509'],
 ['molybdenum-98',24.39,18857456,'4664e1d0a88dde532a03617d8fbd97c7a18eb449ea79670b4457a75562173613'],
 ['molybdenum-96',16.67,18856908,'4f540fb0f299e31fb0487b09d7156c5ff142430f3f99418f0ab26107d212649a'],
 ['molybdenum-95',15.84,18856628,'971e7b78803eb77db265dd58a9310f6a6f05459d5064f2fe235e2288009b55a2'],
 ['molybdenum-92',14.53,18855836,'0ffa5db40c0cacb6b564c47a3672ece7afd465f60adda41aff60f29c9ddadb5d'],
 ['molybdenum-100',9.82,18857988,'81bfb2973f2f739b7aa70cabc468fa76f1b978769bcff929e32a325cc599de0e'],
 ['molybdenum-97',9.6,18857172,'843bfa900cf7c81a2d4874eb6352552467416e733d9d91ca903504764f0ef4c0'],
 ['molybdenum-94',9.15,18856396,'fd8fef090341eef16189ab229e064ee78ed51b453a15a9d093a6f7463099107d'],
 ['technetium-97',null,19255140,'4557994d998bec2d8d1f4e5663d43551be04482b6c21033bb18e248e1c880ee1'],
 ['ruthenium-102',31.55,19654580,'99e97c4176ab7baf33e0e2438f72e199869edda7fbf1b365cfab504af553219d'],
 ['ruthenium-104',18.62,19655204,'183627776aa4329a18ad4a3744bcb034f4e2fce9d2ffd8555cdda2be6d0df7f3'],
];
const radioactive=new Set(['germanium-76','selenium-82','rubidium-87','zirconium-96','molybdenum-100','technetium-97']);
// Atomic number, default mass, shell counts, viewer core size, and central
// core and valence projections from independent study calculations.
const elements={
 zinc:      [30,64,[2,8,18,2],  18,22.6942519535,.1821620073],
 gallium:   [31,69,[2,8,18,3],  28,23.7030254323,.0189192319],
 germanium: [32,74,[2,8,18,4],  28,24.5433918769,.0268892382],
 arsenic:   [33,75,[2,8,18,5],  28,25.3849783252,.0363147976],
 selenium:  [34,80,[2,8,18,6],  28,26.2276240311,.0472404683],
 bromine:   [35,79,[2,8,18,7],  28,27.0710936795,.0597524119],
 krypton:   [36,84,[2,8,18,8],  28,27.9156772408,.0735661762],
 rubidium:  [37,85,[2,8,18,8,1],36,28.8497502606,.0012069142],
 strontium: [38,88,[2,8,18,8,2],36,29.7117108955,.0040542774],
 yttrium:   [39,89,[2,8,18,9,2],36,30.5720741190,.0070838331],
 zirconium: [40,90,[2,8,18,10,2],36,31.4321760994,.0111585083],
 niobium:   [41,93,[2,8,18,12,1],36,32.2903294557,.0150982532],
 molybdenum:[42,98,[2,8,18,13,1],36,33.1503994253,.0211297556],
 technetium:[43,97,[2,8,18,13,2],36,34.0128868864,.0290730992],
 ruthenium: [44,102,[2,8,18,15,1],36,34.8715132116,.0354947372],
};
const groups=elementGroups(PUBLIC_STUDIO_MODELS);
const info=new Map(records);
const route='https://nasresearch.bio/institute/3d-studio?model=';
const read=file=>readFileSync(new URL('../../public'+file,import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const matches=(query,scale)=>filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules',scale,query});
const pad=n=>String(n).padStart(3,'0');

test('Through yttrium the 73 prior isotopes and 34 new entries survive every periodic filter',()=>{
 const throughY=groups.filter(g=>g.number<=39);
 const ids=items=>items.flatMap(g=>g.models.map(m=>m.id)).sort();
 assert.equal(throughY.length,39);
 assert.equal(ids(throughY.filter(g=>g.number<30)).length,73);
 assert.deepEqual(ids(throughY.filter(g=>g.number>=30)),throughYBatch.map(([id])=>id).sort());
 assert.equal(new Set(ids(throughY)).size,107);
 const counts={
  family:[8,14,26,8,11,21,5,14],
  period:[5,16,18,61,7],
  group:[11,14,2,5,2,4,1,4,1,5,2,5,5,10,4,13,5,14],
  block:[27,49,31],
 };
 for(const [mode,expected] of Object.entries(counts)){
  const sections=atomSections(throughY,mode);
  assert.deepEqual(sections.map(s=>s.count),expected);
  assert.deepEqual(ids(sections.flatMap(s=>s.groups)),ids(throughY));
 }
});

test('The approved 16 additional isotopes bring all four partitions through ruthenium to 123',()=>{
 // Keep the original batch 05 snapshot distinct from later Ru isotopes.
 const throughRu=elementGroups(PUBLIC_STUDIO_MODELS.filter(m=>
  !m.id.startsWith('ruthenium-')||['ruthenium-102','ruthenium-104'].includes(m.id))).filter(g=>g.number<=44);
 const ids=items=>items.flatMap(g=>g.models.map(m=>m.id)).sort();
 assert.equal(final16.length,16);
 assert.equal(throughRu.length,44);
 assert.deepEqual(ids(throughRu.filter(g=>g.number>=40)),final16.map(([id])=>id).sort());
 assert.equal(new Set(ids(throughRu)).size,123);
 const counts={
  family:[8,14,42,8,11,21,5,14],
  period:[5,16,18,61,23],
  group:[11,14,2,10,3,11,2,6,1,5,2,5,5,10,4,13,5,14],
  block:[27,49,47],
 };
 for(const [mode,expected] of Object.entries(counts)){
  const sections=atomSections(throughRu,mode);
  assert.deepEqual(sections.map(s=>s.count),expected);
  assert.deepEqual(ids(sections.flatMap(s=>s.groups)),ids(throughRu));
 }
 assert.deepEqual(ids(throughRu.filter(g=>g.number===44)),['ruthenium-102','ruthenium-104']);
 assert.deepEqual(matches('ruthenium-103','atomic'),[]);
 assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,'ruthenium-103'),false);
});

test('Element links open the documented abundance default or the technetium reference isotope',()=>{
 for(const [name,[z,mass]] of Object.entries(elements)){
  const id=name+'-'+mass;
  const group=groups.find(g=>g.number===z);
  assert.equal(group.primary.id,id);
  assert.deepEqual(group.models.filter(m=>isotopeSummary(m.viewProfile.atomicViews.atom).primary).map(m=>m.id),[id]);
  assert.equal(resolveAtom(PUBLIC_STUDIO_MODELS,name),id);
  assert.equal(publicStudioMetadata(name).alternates.canonical,route+id);
  const massOf=m=>m.viewProfile.atomicViews.atom.mass;
  const found=matches(name,'atomic').sort((a,b)=>massOf(a)-massOf(b));
  assert.deepEqual(found.map(m=>m.id),group.models.map(m=>m.id));
 }
 for(const id of radioactive){
  const [filtered]=elementGroups(matches(id,'atomic'),{filtered:true});
  if(id==='technetium-97')assert.equal(filtered.primary.id,id);
  else assert.equal(filtered.primary,undefined);
  assert.deepEqual(filtered.models.map(m=>m.id),[id]);
 }
});

function checkBands(model,spec,source,element){
 const [z,,shells,nCore,core,outer]=elements[element];
 const basis=['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d'].slice(0,z===30?7:z<=36?8:z<=38?9:10);
 const electrons={'1s':2,'2s':2,'2p':6,'3s':2,'3p':6,'4s':2,'3d':10,'4p':Math.min(6,z-30),'5s':shells[4]??0,'4d':z>=39?shells[3]-8:0};
 assert.equal(source.filterCoreElectrons,nCore);
 assert.deepEqual(source.basisOrder,basis);
 if(z>=39){
  // Nb, Mo and Ru have a single 5s electron, while Tc has two.
  const suffix={39:'4d¹ 5s²',40:'4d² 5s²',41:'4d⁴ 5s¹',42:'4d⁵ 5s¹',43:'4d⁵ 5s²',44:'4d⁷ 5s¹'};
  assert.ok(source.groundState.includes(suffix[z]));
  // Reject a mistaken swap even when 4d and 5s have equal populations (Zr).
  const ranges=source.sampleRanges.map(r=>({...r}));
  ranges[8].orbital='4d';
  ranges[9].orbital='5s';
  assert.throws(()=>projectOrbitalDensity({...source,sampleRanges:ranges}),/orbital density/);
  const columns=[...source.basisColumns];
  columns.splice(-2,2,'c_4d','c_5s');
  assert.throws(()=>projectOrbitalDensity({...source,basisColumns:columns}),/orbital density/);
 }
 assert.deepEqual(source.basisColumns,['n','zeta',...basis.map(o=>'c_'+o)]);
 // The 90% integral follows the coefficient order. Starting at Ga the
 // GLB point ranges instead put the full 3d subshell before 4s.
 // For Y through Ru both orders put 5s before 4d, even for the 5s¹ exceptions.
 const inside=basis.reduce((sum,o,i)=>sum+electrons[o]*source.probabilitiesInside90[i],0);
 assert.ok(Math.abs(inside-.9*z)<1e-6);
 const orbitals=[...basis];
 if(z>30)orbitals.splice(5,2,'3d','4s');
 const perElectron=32768;
 let first=0;
 assert.deepEqual(source.sampleRanges,orbitals.map(orbital=>{
  const range={orbital,first,count:electrons[orbital]*perElectron};
  first+=range.count;
  return range;
 }));
 const valence=z===30?'3d + 4s':z<=36?'4s + 4p':z<=38?'5s':'4d + 5s';
 assert.equal(spec.coreLabel,({18:'1s–3p',28:'1s–3d',36:'1s–4p'})[nCore]+' · Core');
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
 if(z<40)assert.ok(error<2e-6);
 else assert.ok(error<=2**(Math.floor(Math.log2(data[0]))-23));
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

for(const [id,percent,size,sha] of [...throughYBatch,...final16]){
 const [name,massText]=id.split('-'),mass=Number(massText);
 const [z,primary,shells]=elements[name];
 const stable=!radioactive.has(id);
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
  if(id==='technetium-97'){
   assert.equal(atom.composition.kind,'reference');
   assert.equal(atom.percent,null);
   assert.equal(summary.badge,'Reference isotope');
   assert.ok(summary.detail.trim());
   assert.doesNotMatch(summary.detail,/%|most abundant/i);
   assert.throws(()=>isotopeSummary({...atom,percent:100}),/composition/);
   assert.throws(()=>isotopeSummary({...atom,composition:{...atom.composition,reason:''}}),/composition/);
  }else{
   assert.equal(summary.badge,mass!==primary?null:percent===100?'Only stable isotope':'Most abundant isotope');
   assert.ok(Number.isFinite(atom.percent)&&Math.abs(atom.percent-percent)<1e-9);
   assert.match(atom.composition.source,/nist\.gov/);
  }
  if(z===35){
   assert.deepEqual(atom.composition.range,mass===79?[50.5,50.8]:[49.2,49.5]);
   assert.match(atom.composition.rangeSource,/ciaaw\.org/);
  }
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
  if(id==='technetium-97'){
   assert.equal(source.badge,'Reference isotope');
   assert.equal(source.fraction,null);
   const facts=info.get(id).facts.map(f=>f.value).join(' ');
   assert.match(facts,/reference|no (?:characteristic|standard)/i);
   assert.doesNotMatch(facts,/%|most abundant/i);
  }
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

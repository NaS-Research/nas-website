import {beginHydrogenComparison} from './hydrogen-comparison.mjs';
import {markers} from './atomic-markers.mjs';
import {isSafeStudioSourceHref} from './model-information-schema.mjs';
import {bohrLegend} from './bohr-particles.mjs';
import {installHydrogenDensity} from './hydrogen-density.mjs';
import {installOrbitalDensity} from './lithium-density.mjs';
export {setOrbitalBand,setOrbitalBand as setLithiumBand} from './lithium-density.mjs';

// The default belongs to the element's evaluated composition, never to the current sort or available subset.
export function isotopeSummary(atom) {
 const {element, mass, status, composition} = atom;
 const validSource=url=>typeof url==='string' && /^https:\/\//.test(url);
 if(!element || !Number.isInteger(mass) || mass<1 || !['Stable','Radioactive'].includes(status)
    || !validSource(atom.statusSource) || !validSource(composition?.source)
    || !Number.isInteger(composition.defaultMass) || composition.defaultMass<1) throw Error('Incomplete isotope evidence');
 const primary=mass===composition.defaultMass;
 if(composition.kind==='reference' && composition.reason?.trim() && atom.percent==null)
   return {primary,badge:primary?'Reference isotope':null,detail:primary?composition.reason:'No characteristic terrestrial abundance.'};
 if(composition.kind==='terrestrial'&&!primary&&status==='Radioactive'&&atom.percent==null&&isSafeStudioSourceHref(atom.traceSource))
   return {primary,badge:null,detail:'Trace amounts occur naturally. There is no representative terrestrial percentage.'};
 // A rounded nominal value can fall outside the more precise terrestrial
 // interval (sulfur-36). Display only the independently sourced range.
 if(composition.kind==='terrestrial'&&composition.intervalOnly===true){
  const range=composition.range;
  if(primary||atom.percent!==null||!Array.isArray(range)||range.length!==2||
     !range.every(Number.isFinite)||range[0]<0||range[1]>100||range[0]>=range[1]||
     !isSafeStudioSourceHref(composition.rangeSource))throw Error('Invalid terrestrial composition range');
  return {primary,badge:null,detail:range.join('–')+'% of terrestrial '+element.toLowerCase()+' atoms. The proportion varies by sample.'};
 }
 if(composition.kind!=='terrestrial' || !Number.isFinite(atom.percent) || atom.percent<=0 || atom.percent>100)
   throw Error('Missing representative isotope composition');
 if(composition.singleIsotope&&primary&&status==='Stable'&&atom.percent===100)
   return {primary,badge:'Only stable isotope',detail:'100% of the standard terrestrial composition by atom count.'};
 if(composition.onlyStable&&primary&&status==='Stable'&&atom.percent===100)
   return {primary,badge:'Only stable isotope',detail:'100% representative terrestrial abundance by atom count. Trace radioactive isotopes also occur naturally.'};
 const percent=atom.percent.toLocaleString('en-US',{maximumSignificantDigits:10});
 if(composition.range){
  const [low,high]=composition.range;
  if(composition.range.length!==2||!Number.isFinite(low)||!Number.isFinite(high)||
     low<0||low>atom.percent||high<atom.percent||high>100||!isSafeStudioSourceHref(composition.rangeSource))
   throw Error('Invalid terrestrial composition range');
  return {primary,badge:primary?'Most abundant isotope':null,
   detail:low+'–'+high+'% of terrestrial '+element.toLowerCase()+' atoms. The NIST representative value is '+percent+'%.'};
 }
 const rounded=atom.percent.toFixed(2);
 const approx=Number(rounded)>0 && Number(rounded)<100 && Number(rounded)!==atom.percent ? '≈'+rounded+'% · ':'';
 return {primary,badge:primary?'Most abundant isotope':null,detail:approx+percent+'% representative terrestrial abundance by atom count. Natural composition varies.'};
}

export function elementGroups(entries,{filtered=false}={}) {
 const groups=new Map(),names=new Map(),ids=new Set();
 for(const item of entries) {
  const atom=item.viewProfile?.atomicViews?.atom;
  if(!atom)continue;
  const {element,number,symbol,mass,composition}=atom;
  if(!Number.isSafeInteger(number)||number<1||!Number.isSafeInteger(mass)||mass<number||
     typeof element!=='string'||!element.trim()||typeof symbol!=='string'||!symbol.trim()||!item.id)
   throw Error('Invalid atomic identity');
  const summary=isotopeSummary(atom);
  const group=groups.get(number)??{element,number,symbol,models:[],masses:new Set(),composition};
  const normalized=element.toLowerCase();
  if(group.element!==element||group.symbol!==symbol||(names.has(normalized)&&names.get(normalized)!==number)||
     group.composition.defaultMass!==composition.defaultMass||group.composition.kind!==composition.kind)
   throw Error('Inconsistent element identity or default');
  if(group.masses.has(mass)||ids.has(item.id))throw Error('Duplicate isotope');
  if(summary.primary)group.primary=item;
  group.masses.add(mass);
  group.models.push(item);
  names.set(normalized,number);
  ids.add(item.id);
  groups.set(number,group);
 }
 return [...groups.values()].sort((a,b)=>a.number-b.number).map(({element,number,symbol,models,primary})=>{
  if(!primary&&!filtered)throw Error('No unique documented default isotope');
  models.sort((a,b)=>a.viewProfile.atomicViews.atom.mass-b.viewProfile.atomicViews.atom.mass);
  return {element,number,symbol,models,primary};
 });
}

// Requested isotope IDs always win. The element slug resolves only to its reviewed default.
export function resolveAtom(entries,slug) {
 if(!slug)return null;
 // Leave other published models such as calcium-ion on their own routes.
 if(entries.some(item=>item.id===slug&&!item.viewProfile?.atomicViews))return null;
 const match=elementGroups(entries).find(g=>g.element.toLowerCase()===slug || slug.startsWith(g.element.toLowerCase()+'-'));
 if(!match)return null;
 if(slug===match.element.toLowerCase())return match.primary.id;
 return match.models.find(item=>item.id===slug)?.id??false;
}

// A Studio instance owns its parsed scene. Keep transforms local to that scene
// and avoid applying the offset multiplier twice when the selector remounts.
const aligned=new WeakMap();
export function usesHydrogenComparison(scene){return aligned.has(scene);}
export function restoreHydrogenScene(scene){
 aligned.get(scene)?.restore();
 aligned.delete(scene);
}
export function atomicViews(asset,scene) {
 const spec=asset.viewProfile?.atomicViews;
 if(!spec)return null;
 function invalid(){throw Error('Atomic representations do not match the reviewed isotope.');}
 const ids=['rho','iso90','bohr','nucleus'];
 if(asset.taxonomy?.collection!=='molecules'||asset.taxonomy?.scale!=='atomic'||spec.initial!=='rho'||
    spec.sourceSHA256!==asset.sourceSHA256||!/^[a-f0-9]{64}$/.test(asset.sourceSHA256)||
    asset.viewProfile.molecularViews||asset.viewProfile.molecularFiles)invalid();
 isotopeSummary(spec.atom);
 const profile={
  'helium-1s2':{z:2,element:'helium',masses:[3,4],state:'1s² ¹S₀'},
  'lithium-1s2-2s1':{z:3,element:'lithium',masses:[6,7],state:'1s² 2s¹ ²S₁/₂'},
  'beryllium-1s2-2s2':{z:4,element:'beryllium',masses:[9],state:'1s² 2s² ¹S₀'},
  'boron-1s2-2s2-2p1':{z:5,element:'boron',masses:[10,11],state:'1s² 2s² 2p¹ ²P°₁/₂'},
  'carbon-1s2-2s2-2p2':{z:6,element:'carbon',masses:[12,13],state:'1s² 2s² 2p² ³P₀'},
  'nitrogen-1s2-2s2-2p3':{z:7,element:'nitrogen',masses:[14,15],state:'1s² 2s² 2p³ ⁴S°₃/₂'},
  'oxygen-1s2-2s2-2p4':{z:8,element:'oxygen',masses:[16,17,18],state:'1s² 2s² 2p⁴ ³P₂'},
  'fluorine-1s2-2s2-2p5':{z:9,element:'fluorine',masses:[19],state:'1s² 2s² 2p⁵ ²P°₃/₂'},
  'neon-1s2-2s2-2p6':{z:10,element:'neon',masses:[20,21,22],state:'1s² 2s² 2p⁶ ¹S₀'},
  'sodium-1s2-2s2-2p6-3s1':{z:11,element:'sodium',masses:[23],state:'1s² 2s² 2p⁶ 3s¹ ²S₁/₂'},
  'magnesium-1s2-2s2-2p6-3s2':{z:12,element:'magnesium',masses:[24,25,26],state:'1s² 2s² 2p⁶ 3s² ¹S₀'},
  'aluminum-1s2-2s2-2p6-3s2-3p1':{z:13,element:'aluminum',masses:[27],state:'1s² 2s² 2p⁶ 3s² 3p¹ ²P°₁/₂'},
  'silicon-1s2-2s2-2p6-3s2-3p2':{z:14,element:'silicon',masses:[28,29,30],state:'1s² 2s² 2p⁶ 3s² 3p² ³P₀'},
  'phosphorus-1s2-2s2-2p6-3s2-3p3':{z:15,element:'phosphorus',masses:[31],state:'1s² 2s² 2p⁶ 3s² 3p³ ⁴S°₃/₂'},
  'sulfur-1s2-2s2-2p6-3s2-3p4':{z:16,element:'sulfur',masses:[32,33,34,36],state:'1s² 2s² 2p⁶ 3s² 3p⁴ ³P₂'},
  'chlorine-1s2-2s2-2p6-3s2-3p5':{z:17,element:'chlorine',masses:[35,37],state:'1s² 2s² 2p⁶ 3s² 3p⁵ ²P°₃/₂'},
  'argon-1s2-2s2-2p6-3s2-3p6':{z:18,element:'argon',masses:[36,38,40],state:'1s² 2s² 2p⁶ 3s² 3p⁶ ¹S₀'},
  'potassium-1s2-2s2-2p6-3s2-3p6-4s1':{z:19,element:'potassium',masses:[39,40,41],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ ²S₁/₂'},
  'calcium-1s2-2s2-2p6-3s2-3p6-4s2':{z:20,element:'calcium',masses:[40,42,43,44,46,48],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 4s² ¹S₀'},
  'scandium-1s2-2s2-2p6-3s2-3p6-3d1-4s2':{z:21,element:'scandium',masses:[45],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹ 4s² ²D₃/₂'},
  'titanium-1s2-2s2-2p6-3s2-3p6-3d2-4s2':{z:22,element:'titanium',masses:[46,47,48,49,50],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d² 4s² ³F₂'},
  'vanadium-1s2-2s2-2p6-3s2-3p6-3d3-4s2':{z:23,element:'vanadium',masses:[50,51],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d³ 4s² ⁴F₃/₂'},
  'chromium-1s2-2s2-2p6-3s2-3p6-3d5-4s1':{z:24,element:'chromium',masses:[50,52,53,54],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹ ⁷S₃'},
  'manganese-1s2-2s2-2p6-3s2-3p6-3d5-4s2':{z:25,element:'manganese',masses:[55],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s² ⁶S₅/₂'},
  'iron-1s2-2s2-2p6-3s2-3p6-3d6-4s2':{z:26,element:'iron',masses:[54,56,57,58],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s² ⁵D₄'},
  'cobalt-1s2-2s2-2p6-3s2-3p6-3d7-4s2':{z:27,element:'cobalt',masses:[59],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁷ 4s² ⁴F₉/₂'},
  'nickel-1s2-2s2-2p6-3s2-3p6-3d8-4s2':{z:28,element:'nickel',masses:[58,60,61,62,64],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁸ 4s² ³F₄'},
  'copper-1s2-2s2-2p6-3s2-3p6-3d10-4s1':{z:29,element:'copper',masses:[63,65],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s¹ ²S₁/₂'},
  'zinc-1s2-2s2-2p6-3s2-3p6-3d10-4s2':{z:30,element:'zinc',masses:[64,66,67,68,70],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² ¹S₀'},
  'gallium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p1':{z:31,element:'gallium',masses:[69,71],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p¹ ²P°₁/₂'},
  'germanium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p2':{z:32,element:'germanium',masses:[70,72,73,74,76],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p² ³P₀'},
  'arsenic-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p3':{z:33,element:'arsenic',masses:[75],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p³ ⁴S°₃/₂'},
  'selenium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p4':{z:34,element:'selenium',masses:[74,76,77,78,80,82],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁴ ³P₂'},
  'bromine-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p5':{z:35,element:'bromine',masses:[79,81],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁵ ²P°₃/₂'},
  'krypton-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6':{z:36,element:'krypton',masses:[78,80,82,83,84,86],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ ¹S₀'},
  'rubidium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-5s1':{z:37,element:'rubidium',masses:[85,87],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 5s¹ ²S₁/₂'},
  'strontium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-5s2':{z:38,element:'strontium',masses:[84,86,87,88],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 5s² ¹S₀'},
  'yttrium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d1-5s2':{z:39,element:'yttrium',masses:[89],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹ 5s² ²D₃/₂'},
  'zirconium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d2-5s2':{z:40,element:'zirconium',masses:[90,91,92,94,96],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d² 5s² ³F₂'},
  'niobium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d4-5s1':{z:41,element:'niobium',masses:[93],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d⁴ 5s¹ ⁶D₁/₂'},
  'molybdenum-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d5-5s1':{z:42,element:'molybdenum',masses:[92,94,95,96,97,98,100],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d⁵ 5s¹ ⁷S₃'},
  'technetium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d5-5s2':{z:43,element:'technetium',masses:[97],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d⁵ 5s² ⁶S₅/₂'},
  'ruthenium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d7-5s1':{z:44,element:'ruthenium',masses:[96,98,99,100,101,102,104],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d⁷ 5s¹ ⁵F₅'},
  'rhodium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d8-5s1':{z:45,element:'rhodium',masses:[103],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d⁸ 5s¹ ⁴F₉/₂'},
  'palladium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d10':{z:46,element:'palladium',masses:[102,104,105,106,108,110],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹⁰ ¹S₀'},
  'silver-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d10-5s1':{z:47,element:'silver',masses:[107,109],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹⁰ 5s¹ ²S₁/₂'},
  'cadmium-1s2-2s2-2p6-3s2-3p6-3d10-4s2-4p6-4d10-5s2':{z:48,element:'cadmium',masses:[111,112,114],state:'1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹⁰ 5s² ¹S₀'},
 }[spec.field];
 const hasOrbitalBands=profile?.z>=3;
 const hasAssetMetadata=!!profile;
 if(hasAssetMetadata){
  // The loader verifies the complete GLB. Check its isotope identity and four keyed roots.
  const source=scene.userData.atomicSource;
  const {atom}=spec;
  const key='NAS.ATOM.Z'+String(profile.z).padStart(3,'0')+'.A'+String(atom.mass).padStart(3,'0')+'.q0';
  if(!profile.masses?.includes(atom.mass)||atom.number!==profile.z||atom.charge!==0||
     !source||source.isotopeID!==key||source.isotopeID!==atom.key||
     asset.id!==profile.element+'-'+atom.mass||
     source.defaultIsotope!==(atom.mass===atom.composition.defaultMass)||
     source.version!==spec.revision||source.atomicNumber!==atom.number||source.massNumber!==atom.mass||
     source.charge!==atom.charge||source.stable!==(atom.status==='Stable')||
     source.groundState!==profile.state||spec.samples!==profile.z*32768||spec.layers.bohr.stationary!==true)invalid();
 }else if(spec.field!=='hydrogen-1s')invalid();
 const names=new Set(),nodes=new Map();
 function walk(node,layer){
  if(ids.includes(node.name)){
   if(layer || names.has(node.name) || node.userData.key!==spec.atom.key+'.'+node.name+'.'+spec.revision)invalid();
   if(!hasAssetMetadata&&(!/^[a-f0-9]{64}$/.test(spec.sources?.[node.userData.key])||node.userData.source!==spec.sources[node.userData.key]))invalid();
   layer=node.name;names.add(layer);
  }
  if(node.material?.isShaderMaterial&&layer==='rho'&&
     ((!hasAssetMetadata&&node.name==='density1s')||(hasOrbitalBands&&node.userData.orbitalDensity===true)))return;
  if(node.isMesh||node.isPoints||node.isLine){
   if(!layer||!node.geometry?.attributes.position?.count||nodes.has(node.name)||node.isLine||
      !spec.layers[layer].names.includes(node.name))invalid();
   nodes.set(node.name,node);
  }
  for(const child of node.children)walk(child,layer);
 }
 walk(scene,null);
 if(names.size!==4 || ids.some(id=>!spec.layers[id].names.every(name=>nodes.has(name))))invalid();
 const points=nodes.get('samples');
 if(!points?.isPoints||points.geometry.attributes.position.count!==spec.samples)invalid();
 if(!hasOrbitalBands){
  Object.assign(points.material,{size:1.35,sizeAttenuation:false,transparent:true,opacity:.32,depthWrite:false});
  points.material.color.set(0x96e6e1);
 }
 const bohr=scene.getObjectByName('bohr');
 if(hasAssetMetadata){
  // The GLB electron markers stay at their initial coordinates as the camera moves.
  const nucleus=scene.getObjectByName('nucleus');
  const neutronCount=spec.atom.mass-spec.atom.number;
  const suffixes=markers('',Math.max(profile.z,neutronCount));
  for(const suffix of suffixes.slice(0,profile.z)){
   if(nodes.get('schematic-proton'+suffix)?.parent!==bohr||nodes.get('electron'+suffix)?.parent!==bohr||
      nodes.get('proton'+suffix)?.parent!==nucleus)invalid();
  }
  for(const [i,suffix] of suffixes.entries()){
   const hasNeutron=i<neutronCount;
   if((nodes.get('schematic-neutron'+suffix)?.parent===bohr)!==hasNeutron||
      (nodes.get('neutron'+suffix)?.parent===nucleus)!==hasNeutron)invalid();
  }
  if(hasOrbitalBands)installOrbitalDensity(scene);
 }else{
  const {centres,stationary}=bohr.userData;
  if(Boolean(stationary)!==Boolean(spec.layers.bohr.stationary))invalid();
  if(!Array.isArray(centres)||centres.length!==1083||!centres.every(Number.isFinite)||
     centres.slice(0,3).some((v,i)=>Math.abs(v-centres[1080+i])>1e-9))invalid();
  if(stationary){
   const marker=nodes.get('electron').position.toArray();
   if(centres.some((value,i)=>Math.abs(value-marker[i%3])>1e-9))invalid();
  }
  if(!scene.getObjectByName('density1s'))installHydrogenDensity(scene.getObjectByName('rho'));
  if(!aligned.has(scene))aligned.set(scene,beginHydrogenComparison(asset,scene));
 }
 const particles=bohrLegend(bohr);
 return ids.map(id=>({id,...spec.layers[id],hidden:ids.filter(other=>other!==id),
  ...(id==='bohr'?{particles}:{})}));
}

// Interpolate the reviewed 30 Hz samples, with the closing sample excluded from playback.
export function schematicMotion(scene) {
 const group=scene.getObjectByName('bohr'),electron=group.getObjectByName('electron');
 const samples=group.userData.centres;
 let frame=0;
 return delta=>{
  if(!group.visible)return false;
  frame=(frame+delta*30)%360;
  const i=Math.floor(frame)*3,t=frame%1;
  const value=k=>samples[i+k]*(1-t)+samples[i+k+3]*t;
  electron.position.set(value(0),value(1),value(2));
  return true;
 };
}

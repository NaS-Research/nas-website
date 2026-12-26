import assert from 'node:assert/strict';
import test from 'node:test';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {filterStudioModels} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import {studioMoleculeShelves} from '../../src/lib/anatomy-studio/library-shelves.mjs';
import {studioAstronomyShelves} from '../../src/lib/anatomy-studio/astronomy-shelves.mjs';
import {elementGroups,isotopeSummary} from '../../src/lib/anatomy-studio/atomic-views.mjs';

const molecules=filterStudioModels(PUBLIC_STUDIO_MODELS,{collection:'molecules'});
const now=new Date('2026-12-25T13:00:00Z');
const byId=id=>molecules.find(model=>model.id===id);
const ids=entries=>entries.map(model=>model.id);

test('Each public molecular model belongs to exactly one populated, illustrated shelf',()=>{
 const groups=studioMoleculeShelves(PUBLIC_STUDIO_MODELS,now);
 assert.deepEqual(groups.map(group=>group.label),[
  'Atoms','Ions','Cell Membranes','Cell Signaling','Enzymes','Hormones','Lipid Transport','Transport Proteins',
 ]);
 assert.deepEqual(ids(groups.flatMap(g=>g.entries)).sort(),ids(molecules).sort());
 for(const group of groups)assert.ok(group.entries.includes(group.cover),group.label);
 const actual=Object.fromEntries(groups.map(g=>[g.id,ids(g.entries)]));
 assert.deepEqual(actual.atoms,[
  'aluminum-27','argon-36','argon-38','argon-40','beryllium-9',
  'boron-10','boron-11','calcium-40','carbon-12','carbon-13',
  'chlorine-35','chlorine-37','fluorine-19','helium-3','helium-4',
  'hydrogen-1','hydrogen-2','hydrogen-3','lithium-6','lithium-7',
  'magnesium-24','magnesium-25','magnesium-26','neon-20','neon-21',
  'neon-22','nitrogen-14','nitrogen-15','oxygen-16','oxygen-17',
  'oxygen-18','phosphorus-31','potassium-39','potassium-40','potassium-41',
  'silicon-28','silicon-29','silicon-30','sodium-23','sulfur-32',
  'sulfur-33','sulfur-34','sulfur-36',
 ]);
 const [hydrogen,helium,lithium,beryllium,boron,carbon,nitrogen]=elementGroups(groups[0].entries);
 assert.equal(hydrogen.primary.id,'hydrogen-1');
 assert.deepEqual(ids(hydrogen.models),['hydrogen-1','hydrogen-2','hydrogen-3']);
 assert.equal(nitrogen.primary.id,'nitrogen-14');
 assert.deepEqual(ids(nitrogen.models),['nitrogen-14','nitrogen-15']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'nitrogen-14'})),['nitrogen-14']);
 assert.equal(carbon.primary.id,'carbon-12');
 assert.deepEqual(ids(carbon.models),['carbon-12','carbon-13']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'carbon-12'})),['carbon-12']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'carbon-13'})),['carbon-13']);
 assert.equal(boron.primary.id,'boron-11');
 assert.deepEqual(ids(boron.models),['boron-10','boron-11']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'boron'})),['boron-10','boron-11']);
 assert.equal(beryllium.primary.id,'beryllium-9');
 assert.deepEqual(ids(beryllium.models),['beryllium-9']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'beryllium'})),['beryllium-9']);
 assert.equal(lithium.primary.id,'lithium-7');
 assert.deepEqual(ids(lithium.models),['lithium-6','lithium-7']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'lithium'})),['lithium-6','lithium-7']);
 assert.equal(helium.primary.id,'helium-4');
 assert.deepEqual(ids(helium.models),['helium-3','helium-4']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'helium'})),['helium-3','helium-4']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'deuterium'})),['hydrogen-2']);
 assert.deepEqual(ids(filterStudioModels(molecules,{query:'tritium'})),['hydrogen-3']);
 const tritium=byId('hydrogen-3').viewProfile.atomicViews.atom;
 const trace=isotopeSummary(tritium);
 assert.equal(trace.primary,false);
 assert.equal(trace.badge,null);
 assert.equal(tritium.status,'Radioactive');
 assert.match(trace.detail,/Trace/);
 assert.doesNotMatch(trace.detail,/%/);
 for(const broken of [{traceSource:undefined},{traceSource:'https://localhost'},{percent:0},{status:'Stable'}])
  assert.throws(()=>isotopeSummary({...tritium,...broken}),/composition/);
 assert.deepEqual(actual.ions,['calcium-ion']);
 assert.deepEqual(actual['cell-membranes'],['lipid-bilayer']);
 assert.deepEqual(actual['cell-signaling'],['beta2-adrenergic-receptor','insulin-receptor-6pxv']);
 assert.deepEqual(actual.enzymes,['acetylcholinesterase-4ey4']);
 assert.deepEqual(actual.hormones,['insulin-4f1g']);
 assert.deepEqual(actual['lipid-transport'],['apob-100','ldlr-docking','lipoprotein-cutaway']);
 assert.deepEqual(actual['transport-proteins'],['glut4-7wsm','human-serum-albumin-1ao6']);
 assert.deepEqual(studioAstronomyShelves(molecules,now),[]);
 assert.deepEqual(studioMoleculeShelves([...molecules].reverse(),now),groups);
});

test('Lithium-6 remains individually searchable without becoming the element default',()=>{
 const matches=filterStudioModels(molecules,{query:'lithium-6'});
 assert.deepEqual(ids(matches),['lithium-6']);
 const [shelf]=studioMoleculeShelves(matches,now);
 assert.equal(shelf.id,'atoms');
 assert.equal(shelf.cover.id,'lithium-6');
 const [filtered]=elementGroups(shelf.entries,{filtered:true});
 assert.equal(filtered.primary,undefined);
 assert.equal(isotopeSummary(filtered.models[0].viewProfile.atomicViews.atom).badge,null);
 const [both]=elementGroups([byId('lithium-7'),byId('lithium-6')]);
 assert.deepEqual(ids(both.models),['lithium-6','lithium-7']);
 assert.equal(both.primary.id,'lithium-7');
 assert.equal(isotopeSummary(both.primary.viewProfile.atomicViews.atom).badge,'Most abundant isotope');
});

test('Filters and search use the visible catalogue, including legacy molecular tags',()=>{
 assert.deepEqual(studioMoleculeShelves([],now),[]);
 for(const group of studioMoleculeShelves(molecules,now)){
  const found=filterStudioModels(molecules,{query:group.label});
  assert.deepEqual(ids(found).sort(),ids(group.entries).sort());
 }
 const filtered=filterStudioModels(molecules,{system:'Cellular transport'});
 const groups=studioMoleculeShelves(filtered,now);
 assert.deepEqual(groups.map(g=>[g.id,g.cover.id]),[['transport-proteins','glut4-7wsm']]);
 assert.deepEqual(studioMoleculeShelves(filterStudioModels(molecules,{scale:'atomic'}),now).map(g=>g.id),['atoms']);
 const other={...byId('calcium-ion'),taxonomy:{...byId('calcium-ion').taxonomy,collection:'medications'}};
 assert.deepEqual(studioMoleculeShelves([other],now),[]);
});

test('Covers rotate at midnight in Chicago and never use an excluded or missing image',()=>{
 const [before,midnight,evening]=['2026-12-26T05:59:59Z','2026-12-26T06:00:00Z','2026-12-27T05:59:59Z']
  .map(date=>studioMoleculeShelves(molecules,new Date(date)));
 for(const [i,g] of before.entries()){
  assert.equal(midnight[i].cover,evening[i].cover);
  assert.equal(g.cover!==midnight[i].cover,g.entries.length>1);
 }
 const added={...byId('insulin-4f1g'),id:'new-peptide',label:'New peptide'};
 assert.equal(studioMoleculeShelves([added],now)[0].cover,null);
 const [group]=studioMoleculeShelves([added,byId('insulin-4f1g')],now);
 assert.deepEqual(ids(group.entries),['insulin-4f1g','new-peptide']);
 assert.equal(group.cover.id,'insulin-4f1g');
});

test('The Atoms shelf preserves element order and isotope identity after filtering',()=>{
 const h=byId('hydrogen-1');
 const isotope=(number,symbol,element,mass,defaultMass)=>({
  ...h,id:symbol+mass,label:element+'-'+mass,
  viewProfile:{atomicViews:{atom:{...h.viewProfile.atomicViews.atom,number,symbol,element,mass,
   composition:{...h.viewProfile.atomicViews.atom.composition,defaultMass}}}},
 });
 const h2=isotope(1,'H','Hydrogen',2,1), he=isotope(2,'He','Helium',4,4);
 const [shelf]=studioMoleculeShelves([he,h2,h],now);
 const elements=elementGroups(shelf.entries);
 assert.deepEqual(elements.map(g=>g.symbol),['H','He']);
 assert.deepEqual(ids(elements[0].models),['hydrogen-1','H2']);
 assert.equal(elements[0].primary,h);
 assert.equal(elementGroups([h2],{filtered:true})[0].primary,undefined);
});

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
 // Reviewed release roster in atomic-number order. Each mass appears exactly once.
 const roster=[
  ['hydrogen',1,2,3],['helium',3,4],['lithium',6,7],['beryllium',9],
  ['boron',10,11],['carbon',12,13],['nitrogen',14,15],['oxygen',16,17,18],
  ['fluorine',19],['neon',20,21,22],['sodium',23],['magnesium',24,25,26],
  ['aluminum',27],['silicon',28,29,30],['phosphorus',31],['sulfur',32,33,34,36],
  ['chlorine',35,37],['argon',36,38,40],['potassium',39,40,41],['calcium',40,42,43,44,46,48],
  ['scandium',45],['titanium',46,47,48,49,50],['vanadium',50,51],['chromium',50,52,53,54],
  ['manganese',55],['iron',54,56,57,58],['cobalt',59],['nickel',58,60,61,62,64],['copper',63,65],
  ['zinc',64,66,67,68,70],['gallium',69,71],['germanium',70,72,73,74,76],['arsenic',75],
  ['selenium',74,76,77,78,80,82],['bromine',79,81],['krypton',78,80,82,83,84,86],
  ['rubidium',85,87],['strontium',84,86,87,88],['yttrium',89],
  ['zirconium',90,91,92,94,96],['niobium',93],['molybdenum',92,94,95,96,97,98,100],
  ['technetium',97],['ruthenium',96,98,99,100,101,102,104],['rhodium',103],
  ['palladium',102,104,105,106,108,110],['silver',107,109],['cadmium',111,112,114],
 ];
 const expected=roster.map(([name,...masses])=>masses.map(mass=>name+'-'+mass));
 assert.deepEqual(actual.atoms,expected.flat().sort());
 const elements=elementGroups(groups[0].entries);
 assert.deepEqual(elements.map(g=>g.number),roster.map((_,i)=>i+1));
 assert.deepEqual(elements.map(g=>ids(g.models)),expected);
 const [hydrogen,helium,lithium,beryllium,boron,carbon,nitrogen]=elements;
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

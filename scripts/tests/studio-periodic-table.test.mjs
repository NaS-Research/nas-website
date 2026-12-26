import assert from 'node:assert/strict';
import test from 'node:test';
import {PERIODIC_TABLE, atomSections} from '../../src/lib/anatomy-studio/periodic-table.mjs';
import {elementGroups} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {filterStudioModels} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

const modes = ['family','period','group','block'];
const symbols = list => list.map(item => item.symbol).join(' ');
const range = (start, end) => Array.from({length:end-start+1}, (_,i) => start+i);

test('All 118 elements have a unique identity and cell, with the two series detached only for display', () => {
 const rows = [
  'H . . . . . . . . . . . . . . . . He',
  'Li Be . . . . . . . . . . B C N O F Ne',
  'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
  'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
  'Cs Ba . Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra . Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
  '. . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu .',
  '. . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr .',
 ];
 assert.deepEqual(PERIODIC_TABLE.map(e => e.number), range(1,118));
 for (const field of ['symbol','element']) assert.equal(new Set(PERIODIC_TABLE.map(e => e[field])).size,118);
 const table = Array.from({length:9}, () => Array(18).fill('.'));
 for (const {symbol,element,period,group,block,row,column} of PERIODIC_TABLE) {
  assert.match(element,/^[A-Z][a-z]+$/);
  assert.equal(table[row-1][column-1], '.');
  table[row-1][column-1] = symbol;
  assert.equal(period, row <= 7 ? row : row - 2);
  if (row <= 7) {
   assert.equal(group,column);
   assert.equal(block, column <= 2 || symbol === 'He' ? 's' : column >= 13 ? 'p' : 'd');
  } else {
   assert.equal(group, column === 3 ? 3 : null);
   assert.equal(block, column === 3 ? 'd' : 'f');
  }
 }
 assert.deepEqual(table.map(row=>row.join(' ')),rows);
 assert.deepEqual([13,16,55].map(z=>PERIODIC_TABLE[z-1].element),['Aluminum','Sulfur','Cesium']);
});

function checkPartition(groups, mode) {
 const sections = atomSections(groups,mode);
 const seen = new Set();
 for (const section of sections) {
  assert.ok(section.id.startsWith(mode+'-'));
  assert.ok(!seen.has(section.id));
  seen.add(section.id);
  assert.ok(section.groups.length);
  const numbers = section.groups.map(g=>g.number);
  assert.deepEqual(numbers,[...numbers].sort((a,b)=>a-b));
  assert.equal(section.count,section.groups.flatMap(g=>g.models).length);
 }
 const items = sections.flatMap(s=>s.groups);
 assert.equal(items.length,groups.length);
 assert.equal(new Set(items).size,groups.length);
 for (const group of groups) assert.ok(items.includes(group));
 const ids = items.flatMap(group=>group.models.map(m=>m.id));
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(ids.length,groups.flatMap(group=>group.models).length);
 return sections;
}

test('All four modes cover the reference table once, with 15 series members by family and 14 ungrouped', () => {
 const fixture = PERIODIC_TABLE.map(entry=>({...entry,models:[{id:entry.symbol}]})).reverse();
 const sections = Object.fromEntries(modes.map(mode=>[mode,checkPartition(fixture,mode)]));
 const counts = mode => sections[mode].map(s=>s.count);
 assert.deepEqual(counts('period'),[2,8,8,18,18,32,32]);
 assert.deepEqual(sections.block.map(s=>s.label),['s-block','p-block','d-block','f-block']);
 assert.deepEqual(counts('block'),[14,36,40,28]);
 assert.deepEqual(sections.group.map(s=>s.label),[
  ...range(1,18).map(n=>'Group '+n),'Lanthanides','Actinides',
 ]);
 assert.equal(symbols(sections.group[2].groups),'Sc Y La Ac');
 assert.deepEqual(sections.group[18].groups.map(g=>g.number),range(58,71));
 assert.deepEqual(sections.group[19].groups.map(g=>g.number),range(90,103));
 const families = Object.fromEntries(sections.family.map(s=>[s.label,symbols(s.groups)]));
 assert.deepEqual(families,{
  'Alkali metals':'Li Na K Rb Cs Fr',
  'Alkaline earth metals':'Be Mg Ca Sr Ba Ra',
  'Transition metals':'Sc Ti V Cr Mn Fe Co Ni Cu Y Zr Nb Mo Tc Ru Rh Pd Ag Hf Ta W Re Os Ir Pt Au Rf Db Sg Bh Hs Mt Ds Rg',
  'Post-transition metals':'Al Zn Ga Cd In Sn Hg Tl Pb Bi Po Cn Nh Fl Mc Lv',
  'Metalloids':'B Si Ge As Sb Te',
  'Other nonmetals':'H C N O P S Se',
  'Halogens':'F Cl Br I At Ts',
  'Noble gases':'He Ne Ar Kr Xe Rn Og',
  'Lanthanides':'La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  'Actinides':'Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
 });
});

test('The 73 published isotopes through copper retain their element, primary, and model identity', () => {
 const catalog = elementGroups(PUBLIC_STUDIO_MODELS);
 for (const group of catalog) {
  const entry = PERIODIC_TABLE[group.number-1];
  assert.equal(group.symbol,entry.symbol);
  assert.equal(group.element,entry.element);
 }
 // Keep this baseline independent of subsequent elements added after Cu.
 const groups = Object.freeze(catalog.filter(g=>g.number<=29).reverse());
 assert.equal(groups.length,29);
 assert.equal(groups.flatMap(g=>g.models).length,73);
 const expected = {
  family:[6,10,25,1,5,15,3,8],
  period:[5,16,18,34],
  group:[9,10,1,5,2,4,1,4,1,5,2,3,5,3,7,3,8],
  block:[21,27,25],
 };
 for (const mode of modes) {
  const sections = checkPartition(groups,mode);
  assert.deepEqual(sections.map(s=>s.count),expected[mode]);
  for (const s of sections) for (const g of s.groups) assert.ok(g.models.includes(g.primary));
 }
});

test('Filtered Studio search keeps only matched isotopes, including groups without a default', () => {
 const search = query => elementGroups(filterStudioModels(PUBLIC_STUDIO_MODELS,{
  collection:'molecules', scale:'atomic', query,
 }),{filtered:true});
 const copper = search('copper-65');
 assert.equal(copper.length,1);
 assert.equal(copper[0].primary,undefined);
 const mixed = [...copper,...search('hydrogen-2'),...search('iron-57')];
 const matches = {family:'Transition metals',period:'Period 4',group:'Group 11',block:'d-block'};
 for (const mode of modes) {
  const [section] = checkPartition(copper,mode);
  assert.equal(section.label,matches[mode]);
  assert.deepEqual(section.groups[0].models.map(m=>m.id),['copper-65']);
  assert.equal(section.groups[0].primary,undefined);
  const sections = checkPartition(mixed,mode);
  assert.deepEqual(sections.flatMap(s=>s.groups.flatMap(g=>g.models.map(m=>m.id))).sort(),
   ['copper-65','hydrogen-2','iron-57']);
  assert.deepEqual(atomSections([],mode),[]);
 }
});

// Navigation metadata for elements, independent of the published isotope catalog.
// The seven rows follow NIST SP 966, with US spellings and modern group numbers.
// https://www.nist.gov/system/files/documents/2024/06/25/NIST_periodictable_June24_iupac.pdf
// https://iupac.org/what-we-do/periodic-table-of-elements/
const periods = [
 'H:Hydrogen He:Helium',
 'Li:Lithium Be:Beryllium B:Boron C:Carbon N:Nitrogen O:Oxygen F:Fluorine Ne:Neon',
 'Na:Sodium Mg:Magnesium Al:Aluminum Si:Silicon P:Phosphorus S:Sulfur Cl:Chlorine Ar:Argon',
 'K:Potassium Ca:Calcium Sc:Scandium Ti:Titanium V:Vanadium Cr:Chromium Mn:Manganese Fe:Iron Co:Cobalt Ni:Nickel Cu:Copper Zn:Zinc Ga:Gallium Ge:Germanium As:Arsenic Se:Selenium Br:Bromine Kr:Krypton',
 'Rb:Rubidium Sr:Strontium Y:Yttrium Zr:Zirconium Nb:Niobium Mo:Molybdenum Tc:Technetium Ru:Ruthenium Rh:Rhodium Pd:Palladium Ag:Silver Cd:Cadmium In:Indium Sn:Tin Sb:Antimony Te:Tellurium I:Iodine Xe:Xenon',
 'Cs:Cesium Ba:Barium La:Lanthanum Ce:Cerium Pr:Praseodymium Nd:Neodymium Pm:Promethium Sm:Samarium Eu:Europium Gd:Gadolinium Tb:Terbium Dy:Dysprosium Ho:Holmium Er:Erbium Tm:Thulium Yb:Ytterbium Lu:Lutetium Hf:Hafnium Ta:Tantalum W:Tungsten Re:Rhenium Os:Osmium Ir:Iridium Pt:Platinum Au:Gold Hg:Mercury Tl:Thallium Pb:Lead Bi:Bismuth Po:Polonium At:Astatine Rn:Radon',
 'Fr:Francium Ra:Radium Ac:Actinium Th:Thorium Pa:Protactinium U:Uranium Np:Neptunium Pu:Plutonium Am:Americium Cm:Curium Bk:Berkelium Cf:Californium Es:Einsteinium Fm:Fermium Md:Mendelevium No:Nobelium Lr:Lawrencium Rf:Rutherfordium Db:Dubnium Sg:Seaborgium Bh:Bohrium Hs:Hassium Mt:Meitnerium Ds:Darmstadtium Rg:Roentgenium Cn:Copernicium Nh:Nihonium Fl:Flerovium Mc:Moscovium Lv:Livermorium Ts:Tennessine Og:Oganesson',
];

const families = [
 'Alkali metals', 'Alkaline earth metals', 'Transition metals', 'Post-transition metals',
 'Metalloids', 'Other nonmetals', 'Halogens', 'Noble gases', 'Lanthanides', 'Actinides',
];

// These mutually exclusive browsing families are an educational convention.
// We use six metalloids, put Po and group 12 among post-transition metals,
// and classify superheavy elements by position. Group 12 remains d-block.
// https://publications.iupac.org/books/rbook/Red_Book_2005.pdf#page=63 (IR-3.5)
// https://goldbook.iupac.org/terms/view/T06456
function familyFor(symbol, group) {
 if (['H','C','N','O','P','S','Se'].includes(symbol)) return 'Other nonmetals';
 if (['B','Si','Ge','As','Sb','Te'].includes(symbol)) return 'Metalloids';
 if (group === 1) return 'Alkali metals';
 if (group === 2) return 'Alkaline earth metals';
 if (group <= 11) return 'Transition metals';
 if (group === 17) return 'Halogens';
 if (group === 18) return 'Noble gases';
 return 'Post-transition metals';
}

// We use the La/Ac group 3 convention. Detached rows include the d-block
// heads of both series. The other 14 members of each have no numeric group.
// https://iupac.org/project/2015-039-2-200/
// https://periodic-table.rsc.org/element/57/lanthanum
// https://periodic-table.rsc.org/element/89/Actinium
function position(period, index, length, symbol) {
 if (period >= 6 && index >= 2 && index <= 16) {
  const head = index === 2;
  return {
   group: head ? 3 : null, block: head ? 'd' : 'f',
   family: period === 6 ? 'Lanthanides' : 'Actinides',
   row: period + 2, column: index + 1,
  };
 }
 // Anchor each period at the two edges. He is in group 18 with a 1s² shell.
 // https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=2
 const left = index === 0 || (index === 1 && period > 1);
 const group = left ? index + 1 : 18 - (length - 1 - index);
 const block = group <= 2 || symbol === 'He' ? 's' : group <= 12 ? 'd' : 'p';
 return {group, block, family: familyFor(symbol, group), row: period, column: group};
}

export const PERIODIC_TABLE = Object.freeze(periods.flatMap((line, i) =>
 line.split(' ').map((entry, index, row) => {
  const [symbol, element] = entry.split(':');
  const period = i + 1;
  return {symbol, element, period, ...position(period, index, row.length, symbol)};
 })
).map((entry, i) => Object.freeze({number: i + 1, ...entry})));

const sections = {
 family: families,
 period: periods.map((_, i) => i + 1),
 group: [...Array.from({length: 18}, (_, i) => i + 1), 'Lanthanides', 'Actinides'],
 block: ['s','p','d','f'],
};

function sectionLabel(mode, key) {
 if (mode === 'block') return key + '-block';
 if (mode === 'period') return 'Period ' + key;
 if (mode === 'group' && typeof key === 'number') return 'Group ' + key;
 return key;
}

// A filtered group can lack its primary isotope. Keep the group's actual
// models and identity, and never restore a filtered or unavailable model.
export function atomSections(groups, mode = 'family') {
 const byNumber = new Map(groups.map(group => [group.number, group]));
 const buckets = new Map(sections[mode].map(key => [key, {
  id: mode + '-' + String(key).toLowerCase().replaceAll(' ', '-'),
  label: sectionLabel(mode, key), groups: [], count: 0,
 }]));
 for (const entry of PERIODIC_TABLE) {
  const group = byNumber.get(entry.number);
  if (!group?.models.length) continue;
  const section = buckets.get(entry[mode] ?? entry.family);
  section.groups.push(group);
  section.count += group.models.length;
 }
 return [...buckets.values()].filter(section => section.count > 0);
}

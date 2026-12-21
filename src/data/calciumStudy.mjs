import {drugHref} from './clinicalConnections.mjs';

export const signId = 'trousseau-sign-of-latent-tetany';
export const signTitle = 'Trousseau sign of latent tetany';
export const signAliases = [
  'Trousseau’s sign', "Trousseau's sign", 'Trousseaus sign', 'carpopedal spasm',
  'carpal spasm', 'hand spasm', 'main d’accoucheur', "main d'accoucheur",
  'obstetrician’s hand', 'obstetrician hand', 'cuff-induced spasm',
];
export const calciumAliases = ['hypocalcaemia', 'low blood calcium', 'low serum calcium','low calcium', 'low ionized calcium','low ionised calcium'];
export const sources = {
  total:{label:'Mayo Clinic Laboratories · Calcium, Total, Serum (CA)',href:'https://www.mayocliniclabs.com/test-catalog/overview/601514'},
  free:{label:'Mayo Clinic Laboratories · Calcium, Ionized, Serum (CAI)',href:'https://www.mayocliniclabs.com/test-catalog/overview/8378'},
  manual:{label:'Merck Manual Professional · Hypocalcemia',href:'https://www.merckmanuals.com/professional/nephrology/electrolyte-disorders/hypocalcemia'},
  test:{label:'MedlinePlus · Calcium blood test',href:'https://medlineplus.gov/lab-tests/calcium-blood-test/'},
  position:{label:'Brazilian Society of Endocrinology and Metabolism · Hypoparathyroidism and signs of tetany',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10118685/'},
  posture:{label:'Clinical case · Cuff-induced carpal spasm',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7198088/'},
  observation:{label:'CMAJ · Trousseau sign in hypocalcemia',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3091937/'},
  units:{label:'Merck Manual Professional · Moles and milliequivalents',href:'https://www.merckmanuals.com/professional/resources/unit-of-measure-conversions/unit-of-measure-conversions'},
  distinction:{label:'StatPearls · Trousseau sign and the distinction from Trousseau syndrome',href:'https://www.ncbi.nlm.nih.gov/books/NBK557832/'},
};
const label = (title,setid)=>({label:'DailyMed · '+title,href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+setid});
export const calciumReports = [
  {name:'Alendronate',slug:'alendronate',aliases:['Fosamax'],
   detail:'Calcium levels can fall slightly. Symptomatic hypocalcemia has been reported, usually in people with other risk factors.',
   source:label('Fosamax, mineral metabolism and adverse reactions','14e931fd-2c5f-4d90-b7db-5980706f4a56')},
  {name:'Omeprazole',slug:'omeprazole',aliases:['Prilosec'],
   detail:'Prolonged use can rarely lower magnesium. Low magnesium can in turn lower blood calcium.',
   source:label('Prilosec, low magnesium and mineral metabolism','b6761f84-53ac-4745-a8c8-1e5427d7e179')},
].map(drug=>({...drug,href:drugHref(drug.slug)}));
export const calcitriol = {
  name:'Calcitriol',href:drugHref('calcitriol'),
  detail:'Clinicians may use this active form of vitamin D to manage low calcium in certain forms of hypoparathyroidism.',
  source:label('Calcitriol capsules, indications and usage','cdcaffc6-e14e-4607-b77b-fc78a8382f60')
};

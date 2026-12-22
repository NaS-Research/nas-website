import {drugHref} from './clinicalConnections.mjs';

export const glucoseNames = ['hypoglycaemia','low blood glucose','low blood sugar'];
export const tremorNames = ['hand tremor','postural tremor','shaking','shaky hands','trembling','enhanced physiologic tremor'];
export const tremorId = 'tremor';
export const glucoseId = 'hypoglycemia';
export const glucoseSources = {
 ada:{label:'American Diabetes Association · Standards of Care in Diabetes 2027, table 6.5',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC13875141/'},
 guide:{label:'NIDDK · Low blood glucose',href:'https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia'},
 endocrine:{label:'Endocrine Society · Evaluating hypoglycemia in adults',href:'https://academic.oup.com/jcem/article/94/3/709/2596247'},
 trial:{label:'Heller and colleagues · Tremor and awareness during induced hypoglycemia',href:'https://pubmed.ncbi.nlm.nih.gov/2886822/'},
 movement:{label:'International Parkinson and Movement Disorder Society · Classification of tremors',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6530552/'},
 physiology:{label:'Lenka and Jankovic · Tremor syndromes and enhanced physiologic tremor',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8350038/'},
 causes:{label:'MedlinePlus · Tremor and its causes',href:'https://medlineplus.gov/tremor.html'},
 bgc:{label:'RCSB Protein Data Bank · β-D-glucose (BGC)',href:'https://www.rcsb.org/ligand/BGC'}
};
const label=(name,id)=>({label:'DailyMed · '+name,href:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='+id});
export const glucoseDrugs=[
 {slug:'insulin-lispro',name:'Insulin lispro',aliases:['Humalog','rapid-acting insulin'],
  context:'This rapid-acting insulin lowers blood glucose. A delayed meal can increase the risk of a low.',
  detail:'Shakiness can accompany low glucose during insulin therapy. Warning signs vary.',
  source:label('Humalog, hypoglycemia and patient information','c8ecbd7a-0e22-4fc7-a503-faa58c1b6f3f')},
 {slug:'glipizide',name:'Glipizide',aliases:['Glucotrol XL','sulfonylurea'],
  context:'Glipizide is a sulfonylurea. It stimulates insulin release and can cause hypoglycemia.',
  detail:'Clinical trials reported both tremor and hypoglycemia. A tremor alone does not establish that glucose is low.',
  source:label('Glucotrol XL, warnings and clinical trials','eed99b60-d043-4249-9b2a-f05e46fb588d')}
].map(drug=>({...drug,href:drugHref(drug.slug)}));
export const tremorDrugs=[...glucoseDrugs,
 {slug:'albuterol',name:'Albuterol',aliases:['salbutamol','Ventolin HFA'],href:drugHref('albuterol'),
  detail:'Albuterol can cause shakiness even when blood glucose is normal.',
  source:label('Ventolin HFA, adverse reactions and patient information','d92c5d6b-ff10-4087-36a2-1cfc464cb967')}
];

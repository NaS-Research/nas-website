import {released} from './publication.mjs';

const hypoglycemiaDrugSections = {
  safety: [
    'atenolol','bisoprolol','carvedilol','ciprofloxacin','clopidogrel',
    'dapagliflozin','dorzolamide-timolol','dulaglutide','empagliflozin','hydroxychloroquine',
    'insulin-aspart','insulin-degludec','insulin-detemir','insulin-human-insulin-isophane-human','insulin-isophane',
    'labetalol','levofloxacin','liraglutide','metformin','metoprolol',
    'moxifloxacin','nebivolol','ofloxacin','pioglitazone','semaglutide',
    'sitagliptin','sulfamethoxazole-trimethoprim','timolol','tirzepatide'
  ],
  interactions: [
    'allopurinol','amlodipine-benazepril','benazepril','cyclosporine','lisinopril',
    'ramipril'
  ],
};

const heartFailureDrugSections = {
  indications: [
    'bumetanide', 'enalapril', 'hydrochlorothiazide', 'lisinopril', 'sacubitril-valsartan',
    'spironolactone', 'torsemide', 'valsartan'
  ],
  safety: [
    'adalimumab', 'amlodipine-benazepril', 'azithromycin', 'celecoxib', 'diclofenac',
    'dorzolamide-timolol', 'fluorouracil', 'hydrochlorothiazide-lisinopril', 'hydrochlorothiazide-losartan', 'hydrocortisone',
    'ibuprofen', 'indomethacin', 'insulin-aspart', 'insulin-degludec', 'insulin-detemir',
    'insulin-glargine', 'insulin-human-insulin-isophane-human', 'insulin-isophane', 'irbesartan', 'ketorolac',
    'labetalol', 'liothyronine', 'meloxicam', 'metformin', 'metoclopramide',
    'minoxidil', 'nifedipine', 'olmesartan', 'phentermine', 'polyethylene-glycol-3350-with-electrolytes',
    'pregabalin', 'telmisartan', 'testosterone', 'timolol', 'verapamil'
  ],
};

const tremorDrugSections = {
  safety: [
    'acetaminophen-butalbital-caffeine', 'acyclovir', 'albuterol-ipratropium', 'amiodarone', 'brompheniramine-dextromethorphan-pseudoephedrine',
    'budesonide-glycopyrrolate-formoterol', 'bupropion', 'citalopram', 'cyclosporine', 'epinephrine',
    'fluticasone-umeclidinium-vilanterol', 'fluticasone-vilanterol', 'glipizide', 'levalbuterol', 'levothyroxine',
    'liothyronine', 'phentermine', 'risperidone', 'tacrolimus', 'thyroid',
    'valproate'
  ],
};

const drugPassages = {};
for (const [text,kind,id,entries] of [
  ['hypoglycemia','condition','hypoglycemia',hypoglycemiaDrugSections],
  ['heart failure','condition','heart-failure',heartFailureDrugSections],
  ['tremor','sign','tremor',tremorDrugSections],
  ['hives','sign','urticaria',{
    safety:[
      'linaclotide'
    ],
  }],
  ['receptor','term','receptor',{
    pharmacology:[
      'doxazosin','dulaglutide','levalbuterol','meclizine',
      'memantine','mirabegron','montelukast','olanzapine',
      'rimegepant','ropinirole','ubrogepant','zolpidem'
    ],
  }],
  ['receptors','term','receptor',{
    pharmacology:[
      'adalimumab','albuterol-ipratropium','alprazolam','aripiprazole',
      'budesonide','budesonide-formoterol','carvedilol','cetirizine',
      'clopidogrel','dextromethorphan-promethazine','diazepam','estradiol',
      'fluticasone-salmeterol','fluticasone-umeclidinium-vilanterol','fluticasone-vilanterol','hydrochlorothiazide-losartan',
      'irbesartan','levothyroxine','loratadine','loratadine-pseudoephedrine',
      'losartan','morphine','nebivolol','olmesartan',
      'olopatadine','ondansetron','oxycodone','pramipexole',
      'rizatriptan','solifenacin','sumatriptan','tamsulosin',
      'tiotropium','tirzepatide','trazodone','valsartan'
    ],
  }],
  ['urticaria','sign','urticaria',{
    indications:[
      'cyproheptadine','dupilumab','levocetirizine','promethazine'
    ],
    safety:[
      'anastrozole','aripiprazole','dexlansoprazole','diclofenac',
      'ezetimibe','ibuprofen','indomethacin','ketorolac',
      'lamotrigine','nabumetone','naproxen','nystatin',
      'omega-3-acid-ethyl-esters','penicillin-v','ropinirole','sulfamethoxazole-trimethoprim',
      'terbinafine','thiamine','tretinoin'
    ],
  }],
]) {
  for (const [section,slugs] of Object.entries(entries)) {
    for (const slug of slugs) {
      (drugPassages['drug:'+slug+':'+section] ??= []).push([text,kind,id]);
    }
  }
}

// Reviewed anchors are scoped to one passage each. Catalog membership, not a
// string search URL, determines whether a destination may be published.
export const contextualPassages = {
  ...drugPassages,
  'drug:amiodarone:pharmacology':[
    ['action potential','term','action-potential']
  ],
  'drug:bisoprolol:indications':[
    ['HFrEF','condition','heart-failure']
  ],
  'drug:cyanocobalamin:pharmacology':[
    ['myelin','term','myelin']
  ],
  'drug:hydralazine:indications':[
    ['HFrEF','condition','heart-failure']
  ],
  'drug:hydrocodone-acetaminophen:pharmacology':[
    ['brainstem','term','brainstem']
  ],
  'drug:isosorbide:indications':[
    ['HFrEF','condition','heart-failure']
  ],
  'drug:lithium:pharmacology':[
    ['neurotransmitter','term','neurotransmitter']
  ],
  'drug:magnesium-salts:pharmacology':[
    ['acetylcholine','term','acetylcholine']
  ],
  'drug:oxcarbazepine:pharmacology':[
    ['membranes','term','membrane']
  ],
  'drug:pregabalin:indications':[
    ['spinal cord','term','spinal-cord']
  ],
  'drug:sodium-fluoride:dosage':[
    ['ion','term','ion']
  ],
  'drug:sodium-salts:pharmacology':[
    ['ions','term','ion']
  ],
  'drug:tizanidine:indications':[
    ['spinal cord','term','spinal-cord']
  ],
  'drug:tizanidine:pharmacology':[
    ['motor neurons','term','motor-neuron']
  ],
  'learn:saliva:glands-and-signals:Why the mouth can water before tasting':[
    ['nerves','term','nerve']
  ],
  'studio:beta2-adrenergic-receptor:watchFor':[
    ['membrane','term','membrane']
  ],
  'studio:human-wrist-cutaway:observed':[
    ['median nerve','term','median-nerve']
  ],
  'studio:insulin-receptor-6pxv:watchFor':[
    ['receptor','term','receptor']
  ],
  'studio:calcium-ion:watchFor':[
    ['calcium ion','term','ion']
  ],
  'studio:lipoprotein-cutaway:watchFor':[
    ['cell membrane','term','membrane']
  ],
  'studio:glut4-7wsm:illustrated':[
    ['lipid membrane','term','membrane']
  ],
  'studio:beta2-adrenergic-receptor:observed':[
    ['β₂ receptor','term','receptor']
  ],
  'research:illinois-part-d-diabetes-formularies:across-illinois':[
    ['Ozempic','drug','semaglutide'],
    ['Mounjaro','drug','tirzepatide'],
    ['Jardiance','drug','empagliflozin'],
    ['Januvia','drug','sitagliptin']
  ],
  'research:illinois-part-d-diabetes-formularies:the-question':[
    ['dapagliflozin','drug','dapagliflozin']
  ],
  'research:introducing-nas-cortex:gyri-graphs':[
    ['cerebral cortex','term','cerebral-cortex']
  ],
  'research:introducing-nas-cortex:expert-formation':[
    ['stimulus','term','stimulus']
  ],
  'research:introducing-nas-cortex:training-evolution':[
    ['synapses','term','synapse']
  ],
  'learn:albuterol:receptor-signaling:From inhaler to muscle cell':[
    ['β₂ receptor','term','receptor']
  ],
  'learn:albuterol:applied-case:Put the timing in context':[
    ['tremor','sign','tremor']
  ],
  'learn:saliva:glands-and-signals:One reflex, several glands':[
    ['acetylcholine','term','acetylcholine']
  ],
  'learn:pharmacy-practice:pickup:Why the pharmacist pauses':[
    ['Acetaminophen','drug','acetaminophen']
  ],
  'learn:pharmacy-practice:safety:Back to Maya':[
    ['acetaminophen','drug','acetaminophen']
  ],
  'learn:insulin:follow-up:What teach-back reveals':[
    ['possible low','condition','hypoglycemia']
  ],
  'learn:lipoproteins:structure:Why one layer works':[
    ['cell membrane','term','membrane']
  ],
  'learn:lipoproteins:uptake:The receiving dock':[
    ['receptor','term','receptor'],
    ['vesicle','term','vesicle']
  ],
  'learn:milliequivalents:charge:Three measurements':[
    ['ions','term','ion']
  ],
  'drug:furosemide:indications':[
    ['heart failure','condition','heart-failure']
  ],
  'drug:glipizide:safety':[
    ['hypoglycemia','condition','hypoglycemia'],
    ['tremor','sign','tremor']
  ],
  'drug:insulin-lispro:safety':[
    ['hypoglycemia','condition','hypoglycemia']
  ],
  'drug:glimepiride:safety':[
    ['hypoglycemia','condition','hypoglycemia']
  ],
  'drug:insulin-glargine:safety':[
    ['hypoglycemia','condition','hypoglycemia'],
    ['heart failure','condition','heart-failure']
  ],
  'drug:propranolol:safety':[
    ['heart failure','condition','heart-failure'],
    ['hypoglycemia','condition','hypoglycemia']
  ],
  'drug:albuterol:safety':[
    ['tremor','sign','tremor']
  ],
  'drug:amlodipine:safety':[
    ['Peripheral edema','sign','peripheral-edema']
  ],
  'drug:gabapentin:safety':[
    ['peripheral edema','sign','peripheral-edema']
  ],
  'drug:celecoxib:safety':[
    ['urticaria','sign','urticaria'],
    ['peripheral edema','sign','peripheral-edema']
  ],
  'drug:diltiazem:safety':[
    ['peripheral edema','sign','peripheral-edema']
  ],
  'drug:nifedipine:safety':[
    ['Peripheral edema','sign','peripheral-edema']
  ],
  'drug:alendronate:dosage':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:calcium:indications':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:dexlansoprazole:practice':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:esomeprazole:practice':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:estradiol:safety':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:lansoprazole:practice':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:magnesium-salts:safety':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:omeprazole:practice':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:pantoprazole:practice':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:calcitriol:indications':[
    ['hypocalcemia','condition','hypocalcemia']
  ],
  'drug:dapagliflozin:indications':[
    ['heart failure','condition','heart-failure']
  ],
  'drug:empagliflozin:indications':[
    ['heart failure','condition','heart-failure']
  ],
  'condition:benign-paroxysmal-positional-vertigo:How it relates to nystagmus':[
    ['horizontal nystagmus','sign','horizontal-jerk-nystagmus']
  ],
  'condition:viral-infections:How it relates to hives':[
    ['acute hives','sign','urticaria']
  ],
  'condition:hypoglycemia:How clinicians connect the clues':[
    ['tremor','sign','tremor']
  ],
  'condition:hypocalcemia:Why the units matter':[
    ['calcium ion','term','ion']
  ],
  'sign:tremor:context':[
    ['low blood glucose','condition','hypoglycemia']
  ],
  'sign:trousseau-sign-of-latent-tetany:context':[
    ['Low ionized calcium','condition','hypocalcemia']
  ]
};

export function contextualHref(kind,id,{conditions,signs,terms,drugs}) {
  if(kind==='condition'){
    return conditions.some(row=>row.slug===id && released(row)) ? '/institute/conditions-library/'+id : null;
  }
  if(kind==='sign'){
    return signs.some(row=>row.id===id && released(row)) ? '/institute/clinical-signs?case='+id : null;
  }
  if(kind==='term'){
    const term=terms.find(row=>row.id===id && row.section==='Medical Terminology' && released(row));
    return term ? '/institute/medical-terminology/glossary?q='+encodeURIComponent(term.term) : null;
  }
  if(kind==='drug'){
    return drugs.some(row=>row.slug===id && released(row)) ? '/institute/drug-library/'+id : null;
  }
  return null;
}

export function contextualSegments(text,passage,resolve,used=new Set(),passages=contextualPassages) {
  const matches=[];
  for(const [label,kind,id] of passages[passage]??[]){
    const key=kind+':'+id;
    if(used.has(key)) continue;
    const href=resolve(kind,id);
    if(!href) continue;
    const literal=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const hit=new RegExp('(?<![\\p{L}\\p{N}])'+literal+'(?![\\p{L}\\p{N}])','iu').exec(text);
    if(!hit) continue;
    matches.push({index:hit.index,label:hit[0],href,key});
  }
  if(!matches.length) return [{text}];
  const pieces=[];
  let end=0;
  for(const match of matches.sort((a,b)=>a.index-b.index || b.label.length-a.label.length)){
    if(match.index<end) continue;
    if(match.index>end) pieces.push({text:text.slice(end,match.index)});
    pieces.push({text:match.label,href:match.href});
    used.add(match.key);
    end=match.index+match.label.length;
  }
  if(end<text.length) pieces.push({text:text.slice(end)});
  return pieces;
}

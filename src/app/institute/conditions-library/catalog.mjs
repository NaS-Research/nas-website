import {hypoglycemia} from './hypoglycemia.mjs';
import {hypocalcemia} from './hypocalcemia.mjs';
import {released} from '../../../lib/clinical-relations/publication.mjs';
import {heartFailure} from './heart-failure.mjs';

/** @typedef {{slug:string, name:string, category:string, summary:string, aliases:string[], overview?:string, comparisonLabel?:string, medications?:{title:string,href:string,context:string}[],  comparison?:{name:string,pattern:string,body:string}[], sections:{heading:string,body:string}[], signs:{title:string, href?:string, context:string}[], association?:{title:string,href:string,context:string}, sources:{title:string,href:string}[]}} Condition */
export const libraryPath = '/institute/conditions-library';
const nystagmus = '/institute/clinical-signs?case=horizontal-jerk-nystagmus';
const hives = '/institute/clinical-signs?case=urticaria';
const aad = {title:'American Academy of Dermatology: Causes of hives',href:'https://www.aad.org/public/diseases/a-z/hives-causes'};
const aaaai = {title:'AAAAI: Hives and angioedema',href:'https://www.aaaai.org/tools-for-the-public/conditions-library/allergies/hives-%28urticaria%29-and-angioedema-overview'};
/** @type {Condition[]} */
export const conditions = [
  heartFailure,
  hypocalcemia,
  hypoglycemia,
  {
    slug:'viral-infections', name:'Viral infections', category:'Infectious conditions',
    summary:'Infections caused by viruses. Some can trigger a short episode of hives.',
    aliases:['viral illness','virus','viral infection','acute hives'],
    sections:[{heading:'How it relates to hives',body:'Viral illnesses can trigger acute hives. The raised welts reflect a skin reaction, not the presence of the virus in the skin. Hives alone do not establish that a viral infection is present.'}],
    signs:[{title:'Hives',href:hives,context:'Possible trigger of acute hives'}],
    sources:[aad,aaaai],
  },
  {
    slug:'autoimmune-thyroid-disease', name:'Autoimmune thyroid disease', category:'Autoimmune conditions',
    summary:'Conditions in which the immune system targets the thyroid, such as Hashimoto’s disease.',
    aliases:['thyroid autoimmunity','thyroid antibodies','hashimoto','graves','chronic hives'],
    overview:'The thyroid is a small gland in the neck. Its hormones help control how the body uses energy. When the immune system targets the thyroid, the gland can make too little hormone or too much.',
    comparison:[
      {name:'Hashimoto’s disease',pattern:'Usually underactive',passage:'thyroid-underactive',body:'Immune cells gradually damage the thyroid. Over time, it may make too little thyroid hormone (hypothyroidism).'},
      {name:'Graves’ disease',pattern:'Usually overactive',body:'Antibodies stimulate the thyroid, causing it to make too much thyroid hormone (hyperthyroidism).'},
    ],
    sections:[{
      heading:'What clinicians look for',
      body:'Clinicians consider symptoms and exam findings alongside blood tests. Thyroid-stimulating hormone (TSH) signals the thyroid to make hormones. A free T4 test measures how much thyroxine is available to tissues. When the cause is unclear, antibody tests can help identify an autoimmune condition.',
    }],
    signs:[
      {title:'Goiter',context:'In either condition, an enlarged thyroid may cause visible swelling at the front of the neck.'},
      {title:'Eye changes',context:'In Graves’ disease, the eyelids may look puffy or the eyes may bulge.'},
    ],
    association:{title:'Chronic hives',href:hives,context:'Reported association only'},
    sources:[
      {title:'NIDDK · Hashimoto’s disease',href:'https://www.niddk.nih.gov/health-information/endocrine-diseases/hashimotos-disease'},
      {title:'NIDDK · Graves’ disease',href:'https://www.niddk.nih.gov/health-information/endocrine-diseases/graves-disease'},
      {title:'NIDDK · Thyroid tests',href:'https://www.niddk.nih.gov/health-information/diagnostic-tests/thyroid'},
      {title:'Chronic urticaria and thyroid autoimmunity · Meta-analysis',href:'https://pubmed.ncbi.nlm.nih.gov/35181847/'},
    ],
  },
  {
    slug:'vestibular-neuritis', name:'Vestibular neuritis', category:'Balance disorders',
    summary:'When balance signals from one inner ear suddenly weaken, a person may feel intense, lasting vertigo.',
    aliases:['acute unilateral vestibulopathy','AUVP','vertigo','nystagmus'],
    sections:[{heading:'How it relates to nystagmus',body:'The eyes can drift and flick back even when the head is still. The movement is usually side to side with some rotation. The example shows only the horizontal component.'}],
    signs:[{title:'Nystagmus',href:nystagmus,context:'Spontaneous eye movement'}],
    sources:[{title:'Bárány Society · Diagnostic criteria for vestibular neuritis',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9661346/'}],
  },
  {
    slug:'benign-paroxysmal-positional-vertigo', name:'Benign paroxysmal positional vertigo (BPPV)', category:'Balance disorders',
    summary:'Changes in head position, such as rolling over in bed, can trigger brief bouts of vertigo.',
    aliases:['positional vertigo','BPPV','horizontal canal BPPV','lateral canal BPPV','nystagmus'],
    sections:[{heading:'How it relates to nystagmus',body:'The direction of the eye movement depends on which inner ear canal is involved. In horizontal canal BPPV, turning the head while lying down can bring on horizontal nystagmus. The animation illustrates the eye movement without a positional test.'}],
    signs:[{title:'Nystagmus',href:nystagmus,context:'Position-triggered eye movement'}],
    sources:[{title:'American Academy of Otolaryngology–Head and Neck Surgery · BPPV guideline',href:'https://pubmed.ncbi.nlm.nih.gov/28248609/'}],
  },
].filter(released).sort((a,b)=>a.name.localeCompare(b.name));
export const getCondition = slug => conditions.find(entry=>entry.slug===slug);
export const conditionHref = slug => getCondition(slug) ? libraryPath+'/'+slug : null;
export function searchConditions(query) {
 const terms=String(query ?? '').normalize('NFKC').toLocaleLowerCase('en').trim().split(/\s+/).filter(Boolean);
 return conditions.filter(({name,category,summary,aliases})=>{
  const haystack=[name,category,summary,...aliases].join(' ').toLocaleLowerCase('en');
  return terms.every(term=>haystack.includes(term));
 });
}

/** @typedef {{slug:string, name:string, category:string, summary:string, aliases:string[], sections:{heading:string,body:string}[], signs:{title:string, href:string, context:string}[], sources:{title:string,href:string}[]}} Condition */
export const libraryPath = '/institute/conditions-library';
const nystagmus = '/institute/clinical-signs?case=horizontal-jerk-nystagmus';
const hives = '/institute/clinical-signs?case=urticaria';
const aad = {title:'American Academy of Dermatology: Causes of hives',href:'https://www.aad.org/public/diseases/a-z/hives-causes'};
const aaaai = {title:'AAAAI: Hives and angioedema',href:'https://www.aaaai.org/tools-for-the-public/conditions-library/allergies/hives-%28urticaria%29-and-angioedema-overview'};
/** @type {Condition[]} */
export const conditions = [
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
    sections:[{heading:'How it relates to hives',body:'Chronic spontaneous urticaria can occur alongside thyroid autoimmunity. This is an association, not evidence that thyroid disease caused the welts. Hives alone do not establish thyroid disease.'}],
    signs:[{title:'Hives',href:hives,context:'Association with chronic spontaneous urticaria'}],
    sources:[{title:'NIDDK: Hashimoto’s disease',href:'https://www.niddk.nih.gov/health-information/endocrine-diseases/hashimotos-disease'},aaaai],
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
].sort((a,b)=>a.name.localeCompare(b.name));
export const getCondition = slug => conditions.find(entry=>entry.slug===slug);
export const conditionHref = slug => getCondition(slug) ? libraryPath+'/'+slug : null;
export function searchConditions(query) {
 const terms=String(query ?? '').normalize('NFKC').toLocaleLowerCase('en').trim().split(/\s+/).filter(Boolean);
 return conditions.filter(({name,category,summary,aliases})=>{
  const haystack=[name,category,summary,...aliases].join(' ').toLocaleLowerCase('en');
  return terms.every(term=>haystack.includes(term));
 });
}

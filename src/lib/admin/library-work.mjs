// Loaded only for a verified owner, never by the public catalog or search index.
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {PUBLIC_STUDIO_MODELS} from '../anatomy-studio/public-registry.mjs';
import {STUDIO_MODEL_INFORMATION} from '../anatomy-studio/model-information.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '../anatomy-studio/studio-library-thumbnails.mjs';
import {studioLibraryId} from '../anatomy-studio/hand-forearm-views.mjs';
import {PUBLIC_STUDIO_PATH} from '../anatomy-studio/public-model-discovery.mjs';
import {coreDrugs} from '../../data/drugLibrary.js';
import {drugLibraryPath} from '../auth/guest-drug-library.mjs';

export function modelWork(models=PUBLIC_STUDIO_MODELS) {
  const subjects=new Map();
  for(const model of models) {
    const id=studioLibraryId(model.id);
    if(!subjects.has(id))subjects.set(id,[]);
    subjects.get(id).push(model);
  }
  const rows=[];
  for(const [id,variants] of subjects) {
    const model=variants.find(v=>v.id===id) ?? variants[0];
    const fields=[];
    if(variants.some(v=>!STUDIO_MODEL_INFORMATION[v.id]?.watchFor?.trim()))fields.push('model notes');
    if(variants.some(v=>!STUDIO_MODEL_INFORMATION[v.id]?.sources?.length))fields.push('sources');
    if(variants.every(v=>!v.thumbnailURL&&!STUDIO_LIBRARY_THUMBNAILS[v.id]))fields.push('thumbnail');
    // A standalone model need not have been featured anywhere.
    const actions=[];
    if(fields.length)actions.push('Add '+fields.join(', ')+'.');
    if(variants.some(v=>v.publicationApproved===false))actions.push('Resolve the publication hold.');
    if(variants.some(v=>v.deliveryApproved===false))actions.push('Resolve the delivery hold.');
    if(!actions.length)continue;
    rows.push({kind:'model',key:'model:'+id,name:model.label,
      status:fields.length?'Missing information':'Approval needed',
      detail:actions.join(' '),
      href:PUBLIC_STUDIO_PATH+'?model='+encodeURIComponent(model.id),uses:[]});
  }
  return rows;
}

const missing=value=>!value || (typeof value==='string'&&!value.trim())
  || (Array.isArray(value)&&!value.length);

export function terminologyWork(terms) {
  if(!terms)return [];
  const rows=[];
  for(const term of terms){
    if(!term.id||!term.term)continue;
    const fields=[];
    if(missing(term.definition))fields.push('definition');
    if(missing(term.source))fields.push('source');
    if(missing(term.pronunciation))fields.push('pronunciation guide');
    if(!term.spoken)fields.push('audio');
    const review=term.needsReview===true || term.verified===false;
    if(fields.length || review) rows.push({kind:'term',key:'dictionary:'+term.id,name:term.term,
      status:review?'Verification needed':'Missing information',
      detail:[review?'Verify the dictionary entry.':'',fields.length?'Add '+fields.join(', ')+'.':''].filter(Boolean).join(' '),
      href:'/account/admin/medical-terminology?term='+encodeURIComponent(term.id),uses:[]});
  }
  return rows;
}

// The final inventory review supersedes partial batch statuses. Never send the
// ledger, internal evidence paths or raw source data to the browser.
export function drugWork(ledger) {
  const flags=ledger.fullInventoryClosure?.remainingReviewFlags;
  if(!Array.isArray(flags)||!Array.isArray(ledger.drugs))throw Error('Audit unavailable');
  const resolutions=ledger.postClosureClinicalFollowUps ?? [];
  const drugs=new Map(coreDrugs.map(d=>[d.slug,d]));
  const items=new Map();
  function add(drug,detail) {
    if(!drug||!detail)return;
    if(items.has(drug.slug)){
      items.get(drug.slug).detail+=' '+detail;
      return;
    }
    items.set(drug.slug,{key:'drug:'+drug.slug,name:drug.generic[0].toUpperCase()+drug.generic.slice(1),
      kind:'drug',status:'Audit follow-up',detail,href:drugLibraryPath+'/'+drug.slug,uses:[]});
  }
  for(const flag of flags) {
    if(typeof flag!=='string')throw Error('Check audit format');
    // Match only verified inventory flags. Leave unknown subjects unlinked.
    const drug=/\bciprofloxacin\b/i.test(flag)?drugs.get('ciprofloxacin'):
      /\b(APAP|acetaminophen)\b/i.test(flag)?drugs.get('acetaminophen'):null;
    if(!drug)throw Error('Reconcile audit flags');
    const resolved=resolutions.some(review=>review.slug===drug.slug && review.flag===flag && review.status==='resolved');
    if(!resolved)add(drug,flag);
  }
  for(const item of ledger.drugs) {
    if(item.status==='requires_review'||item.materialErrors?.length)
      add(drugs.get(item.slug),'Reconcile the source review for this profile.');
  }
  return [...items.values()];
}

async function readAudit(){
  const file=join(process.cwd(),'docs/drug-library/completion-audit.json');
  return drugWork(JSON.parse(await readFile(file,'utf8')));
}

export async function libraryWork(terms){
  const updates=[...modelWork(),...terminologyWork(terms)];
  try{return {updates:[...updates,...await readAudit()],drugAudit:true};}
  catch{return {updates,drugAudit:false};}
}

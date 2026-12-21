// Imported only through server.js in the application. These are references, not
// page declarations. Creating a reference must never create a public page.
import vocabulary from '../../app/learn/withdrawal-reflex/entries.json' with {type:'json'};
import {conditions} from '../../app/institute/conditions-library/catalog.mjs';
import {findClinicalExamples} from '../../app/institute/clinical-signs/public-study/directory.mjs';
import {publicLearningModules} from '../publicLearningModules.mjs';
import {definitions,clinicalSegments} from '../../components/clinical-library/clinicalTerms.mjs';
import {canonicalId,relations} from './relations.mjs';
import {keyOf,released,validId} from './publication.mjs';

// Reviewed, typed exceptions to the search taxonomy. Do not infer these from
// proximity in text, a related-content carousel, or a search alias.
const tags = {
  milliequivalents: [
    ['term','Milliequivalent','catalog.mjs · Milliequivalents, Part 1'],
  ],
  respiratory: [
    ['condition','Asthma','catalog.mjs · Asthma'],
    ['condition','Chronic obstructive pulmonary disease','catalog.mjs · COPD'],
  ],
  albuterol: [
    ['condition','Asthma','catalog.mjs · Asthma'],
    ['sign','Wheezing','Journey.jsx · opening case'],
    ['sign','Tremor','question-bank.mjs · effects beyond the airway'],
  ],
  insulin: [
    ['condition','Hypoglycemia','questions.mjs · low blood glucose'],
  ],
  'withdrawal-reflex': [
    ['symptom','Pain','lesson.js · Observation and interpretation'],
  ],
};

// Private editorial inventories, when in use, only ever suppress an entry.
// Publication requires registration in the corresponding active catalog.
const editorial = [
  {kind:'sign', id:'trousseau-sign-of-latent-tetany', name:'Trousseau sign of latent tetany',
    status:'draft', visualApproval:'pending'},
];

const sections = new Map([['Medical Terminology','term'],['Conditions Library','condition'],
  ['Clinical Signs','sign'],['Symptoms','symptom']]);
export const exampleKind = item => item.type === 'Symptom' ? 'symptom' : 'sign';
const label = value => value.charAt(0).toUpperCase()+value.slice(1);
const identityAliases = {
  'condition:benign-paroxysmal-positional-vertigo':['BPPV','Benign paroxysmal positional vertigo'],
  'condition:heart-failure':['HF','CHF','Congestive heart failure'],
  'condition:viral-infections':['Viral illness','Viral infection'],
  'condition:autoimmune-thyroid-disease':['Thyroid autoimmunity'],
  'sign:urticaria':['Hives','Chronic hives'],
};
export function signTarget(item) {
  const matched = /^\/institute\/clinical-signs\?case=([a-z0-9-]+)$/.exec(item.href ?? '');
  return item.signId ?? matched?.[1] ?? canonicalId(item.title);
}
function usedTerms(c) {
  // Exactly the same passages as the published annotation renderer.
  const rows = [[c.slug==='hypocalcemia'?'calcium-overview':'overview',c.overview],...(c.comparison??[]).flatMap(t=>[[t.pattern,t.name],[t.passage ?? (t.pattern==='HFrEF'?'chamber':null),t.body]]),
    ...c.sections.map(t=>[t.heading,t.body]),...(c.medications??[]).map(t=>[t.title.toLowerCase(),t.context])];
  return rows.flatMap(([passage,text])=>text && passage ? clinicalSegments(text,passage)
    .map(s=>definitions[s.key]).filter(Boolean):[]);
}

export function libraryRelations(dictionary = null, pending = editorial) {
  const records = [], edges = [];
  function add(kind,id,name,record) {
    const key = keyOf(kind,id);
    records.push({kind,id,name,identityAliases:record.identityAliases ?? identityAliases[key]});
    return key;
  }
  function cite(from,kind,name,evidence,id=canonicalId(name)) {
    edges.push({from,kind,name,evidence,id});
  }
  for(const item of conditions) {
    const from = add('condition',item.slug,item.name,item);
    for(const sign of [...item.signs,item.association].filter(Boolean)) {
      cite(from,sign.kind ?? 'sign',sign.title,item.sources[0]?.href,signTarget(sign));
    }
    if(item.slug==='heart-failure') {
      cite(from,'symptom','Dyspnea',definitions.dyspnea.source);
    }
    if(['heart-failure','hypocalcemia'].includes(item.slug)) {
      for(const term of usedTerms(item)) cite(from,'term',term.readMore ?? term.name,term.source);
    }
  }
  for(const item of findClinicalExamples('',{})) {
    const from = add(exampleKind(item),item.id,item.title,item);
    if(item.dictionaryTerm) cite(from,'term',label(item.dictionaryTerm),item.source);
    for(const condition of item.associatedConditions ?? []) {
      const slug = condition.conditionId ?? condition.href?.split('/').at(-1);
      if(slug) cite(from,'condition',condition.name,condition.source?.href,slug);
    }
  }
  for(const item of publicLearningModules.filter(released)) {
    const id = item.href.slice('/learn/'.length);
    if (!validId(id)) continue;
    const from = add('module',id,item.title,item);
    for(const [kind,name,source,targetId] of tags[id] ?? []) cite(from,kind,name,id+'/'+source,targetId);
    if(id==='withdrawal-reflex') for(const term of vocabulary) {
      cite(from,sections.get(term.section),label(term.term),'The Withdrawal Reflex · '+term.time,term.id);
    }
  }
  for(const item of pending) {
    if(released(item)) throw Error('Only unpublished records belong in the editorial inventory');
    // A live catalog identity takes precedence over its former task. Keeping
    // that task in editorial must never break a publish or require a link flip.
    if(records.some(r=>r.kind===item.kind && (r.id===item.id ||
      [r.name,...(r.identityAliases ?? [])].some(alias=>canonicalId(alias)===item.id))))continue;
    records.push(item);
  }
  return relations({records,edges,dictionary});
}

// Only the lesson's own approved wording goes to the client. Never spread a
// source record, use its URL field, or send an unpublished ID or dictionary URL.
export function lessonWords(graph) {
  return vocabulary.map(t=>{
    const href=graph.href('module:withdrawal-reflex',sections.get(t.section),t.id);
    return {term:t.term,definition:t.definition,...(href ? {href,section:t.section} : {})};
  });
}

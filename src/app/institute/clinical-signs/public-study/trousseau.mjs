import {conditionHref} from '../../conditions-library/catalog.mjs';
import {hypocalcemia} from '../../conditions-library/hypocalcemia.mjs';
import {calciumAliases, calciumReports, signAliases, signId, signTitle, sources} from '../../../../data/calciumStudy.mjs';

const art='/clinical-signs/trousseau-v05/';
export const trousseau = {
  id:signId,title:signTitle,region:'Hand',system:'Neuromuscular',type:'Sign',
  aliases:[...signAliases,...calciumAliases,hypocalcemia.name,'blood pressure cuff'],
  summary:'Compare a relaxed hand with the spasm that can appear during a blood pressure cuff exam.',
  definition:'During a clinical exam, an inflated blood pressure cuff on the upper arm can bring out an involuntary hand spasm. This response is called Trousseau sign of latent tetany.',
  whatToNotice:'The wrist bends toward the palm. The fingers draw together and bend at the large knuckles (MCP joints), while the smaller finger joints (IP joints) straighten. The thumb moves inward across the palm.',
  context:'Low ionized calcium is one explanation. Low magnesium or alkalosis can also produce the sign. Some people show it without an identifiable electrolyte disturbance.',
  distinction:'Trousseau syndrome is a separate term for a pattern of blood clots associated with cancer.',
  associatedConditions:[{name:hypocalcemia.name,aliases:calciumAliases,href:conditionHref(hypocalcemia.slug),
    detail:'When free calcium falls, nerves can trigger muscle contractions more easily. Blood tests help establish the cause.',source:sources.manual}],
  medicationTriggers:{heading:'Medications and calcium levels',
    note:'These labels describe changes in blood chemistry. The hand posture alone cannot identify a medication as the cause.',
    items:calciumReports},
  sources:[sources.observation,sources.posture,sources.position,sources.manual,sources.distinction,sources.test],
  media:{type:'arm-study',cover:art+'arm-spasm.png',clip:art+'motion.mp4',poster:art+'arm.png',
    views:[
      {label:'Relaxed hand',asset:art+'relaxed.png',alt:'The wrist is nearly straight. The thumb lies away from the fingers.'},
      {label:'Cuff-induced spasm',asset:art+'spasm.png',alt:'The wrist and large knuckles bend. The fingers stay extended at the smaller joints as the thumb crosses toward the palm.'},
    ]},
};

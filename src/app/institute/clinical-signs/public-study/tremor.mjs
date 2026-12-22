import {conditionHref} from '../../conditions-library/catalog.mjs';
import {glucoseNames,glucoseId,tremorNames,tremorId,tremorDrugs,glucoseSources as refs} from '../../../../data/glucoseStudy.mjs';

export const tremor={
 id:tremorId,title:'Tremor',region:'Hand',type:'Sign',system:'Neurologic',
 aliases:[...tremorNames,...glucoseNames,'hypoglycemia','insulin','albuterol','hand shaking'],
 identityAliases:['tremors'],dictionaryTerm:'tremor',source:refs.movement.href,
 summary:'Compare a steady hand with a fine, rhythmic movement while the arm stays extended.',
 definition:'A tremor is an involuntary, rhythmic movement back and forth. This example shows a postural tremor while the hand is held out.',
 whatToNotice:'Watch the fingertips against the fixed line. They move farther than the wrist. Slow the example to see each change in direction.',
 context:'A small tremor can become easier to see with fatigue, anxiety, caffeine or low blood glucose. Some medicines and neurologic conditions can also cause tremor.',
 distinction:'Clinicians consider when the movement appears, which parts of the body move and what else has changed. This pattern alone cannot identify the cause.',
 associatedConditions:[{name:'Hypoglycemia',aliases:glucoseNames,conditionId:glucoseId,href:conditionHref(glucoseId),
   detail:'Shaking can occur as blood glucose falls. Some lows cause no visible tremor.',source:refs.trial}].filter(c=>c.href),
 medicationTriggers:{heading:'Medications and tremor',note:'These examples involve different mechanisms. The same movement can occur for reasons unrelated to medication.',items:tremorDrugs},
 sources:[refs.movement,refs.physiology,refs.causes,refs.trial,refs.guide],
 media:{type:'tremor',cover:'/clinical-signs/tremor-v1/hand.webp',poses:'/clinical-signs/tremor-v1/postures.webp'}
};

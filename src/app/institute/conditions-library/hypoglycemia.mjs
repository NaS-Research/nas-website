import {glucoseNames,glucoseId,tremorId,glucoseDrugs,glucoseSources as refs} from '../../../data/glucoseStudy.mjs';
export const hypoglycemia = {
 slug:glucoseId,name:'Hypoglycemia',category:'Metabolic conditions',
 identityAliases:glucoseNames,aliases:[...glucoseNames,'insulin','sulfonylurea','tremor','shakiness','sweating'],
 summary:'Low blood glucose can cause shaking, sweating or confusion. Sometimes there is little warning.',
 overviewPassage:'glucose-overview',
 overview:'Hypoglycemia means blood glucose has fallen too low. Someone who usually notices shaky hands or a racing heart may have another low with few warning signs.',
 comparisonLabel:'Two ways low blood glucose can affect the body',
 comparison:[
  {name:'Shaking and sweating',pattern:'Early warning signs',body:'As glucose falls, the body releases hormones such as adrenaline. The hands may tremble, the heart may beat faster and the skin may feel damp.'},
  {name:'Confusion and difficulty speaking',pattern:'Effects on the brain',body:'The brain relies on glucose for energy. When too little is available, a person may struggle to think clearly, speak or coordinate movement. These changes can be the first clues.'}
 ],
 sections:[
  {heading:'How low is low in diabetes?',body:'For people with diabetes, glucose below 70 mg/dL (3.9 mmol/L) is an alert. Level 1 is below 70 but at least 54 mg/dL (3.0 mmol/L). Level 2 is below 54 mg/dL. At either level, symptoms may be absent.'},
  {heading:'What makes an episode severe?',body:'Level 3 means a change in thinking or physical ability leaves a person needing someone else’s help to recover, regardless of the glucose reading. A seizure or loss of consciousness is a medical emergency.'},
  {heading:'Why glucose can fall',body:'A meal may come later than expected, or muscles may use more glucose during and after activity. When insulin is still working, glucose can fall faster than the body can replace it.'},
  {heading:'How clinicians connect the clues',body:'A tremor has many causes. In adults without diabetes, clinicians look for symptoms or signs alongside a low laboratory plasma glucose level and improvement when glucose rises. Together these findings are called Whipple’s triad.'}
 ],
 signs:[{title:'Tremor',signId:tremorId,href:'/institute/clinical-signs?case='+tremorId,context:'A fine, repeated movement can be visible when the hand is held out. Its speed and size cannot tell you the glucose level.'}],
 medications:glucoseDrugs.map(({name:title,href,context})=>({title,href,context})),
 sources:[refs.ada,refs.guide,refs.endocrine,refs.trial,...glucoseDrugs.map(d=>d.source),refs.bgc].map(({label:title,href})=>({title,href}))
};

import {calciumAliases, calciumReports, calcitriol, signId, sources} from '../../../data/calciumStudy.mjs';

export const hypocalcemia = {
  slug:'hypocalcemia',name:'Hypocalcemia',category:'Electrolyte disorders',
  aliases:[...calciumAliases,'Ca²⁺','Ca2+','tetany'],
  summary:'Low blood calcium can make nerves more excitable, causing tingling or muscle spasms.',
  overview:'Hypocalcemia means the calcium level in the blood is low. A rapid drop in ionized calcium can cause tingling around the mouth or in the fingertips. A gradual drop may cause few symptoms.',
  comparisonLabel:'Two ways to measure blood calcium',
  comparison:[
    {name:'Total calcium',pattern:'All forms',passage:'calcium-total',body:'Total calcium includes free calcium, calcium bound to proteins such as albumin and calcium complexed with other substances. Low albumin can lower the total even when free calcium is normal.'},
    {name:'Ionized calcium',pattern:'Free calcium',body:'This is the electrically charged calcium available to nerves and muscles. When its level falls, nerves can fire more easily and muscles may contract involuntarily.'},
  ],
  intervals:[
    {test:'Total calcium',age:'18–59 years',mg:'8.6–10.0',mmol:'2.15–2.50'},
    {test:'Total calcium',age:'60 years and older',mg:'8.8–10.2',mmol:'2.20–2.55'},
    {test:'Ionized calcium',age:'3–23 years',mg:'4.83–5.52',mmol:'1.21–1.38'},
    {test:'Ionized calcium',age:'24–97 years',mg:'4.57–5.43',mmol:'1.14–1.35'},
  ],
  sections:[
    {heading:'Why calcium can fall',body:'Parathyroid hormone helps regulate calcium. Too little of this hormone after neck surgery can lower blood calcium. Other causes include vitamin D deficiency, kidney disease and severely low magnesium.'},
    {heading:'How clinicians interpret a result',body:'Clinicians consider symptoms, how fast the level changed and the albumin level. A higher blood pH increases calcium binding to proteins and can lower ionized calcium. Measuring ionized calcium directly can clarify a low total result. Other tests may include magnesium, phosphate, kidney function, parathyroid hormone and vitamin D. Severe hypocalcemia can cause seizures or disturb the heart rhythm.'},
    {heading:'Why the units matter',body:'A millimole measures an amount of a substance. A milliequivalent reflects its charge. Each calcium ion (Ca²⁺) carries two positive charges, so 1 mmol of Ca²⁺ equals 2 mEq. This conversion alone says nothing about whether a blood level is low.'},
  ],
  signs:[{title:'Trousseau sign of latent tetany',href:'/institute/clinical-signs?case='+signId,context:'During an exam, a clinician may use a blood pressure cuff to bring out a characteristic spasm of the hand. Other changes in blood chemistry can produce it too.'}],
  medications:[...calciumReports,calcitriol].map(({name:title,href,detail:context})=>({title,href,context})),
  sources:[sources.total,sources.free,sources.test,sources.manual,sources.position,sources.observation,sources.units,
    ...calciumReports.map(item=>item.source),calcitriol.source,
    {label:'RCSB Protein Data Bank · Human serum albumin (1AO6)',href:'https://www.rcsb.org/structure/1AO6'}].map(({label:title,href})=>({title,href})),
};

import {calcium as ca,sodium as na} from "./math.mjs";
// Each row carries the input, the factor, the output and two common missteps.
export const boards=[
 {label:"Sodium",question:"How many mEq of Na⁺ does 0.630 g of NaHCO₃ supply?",detail:"NaHCO₃ · 22.99 + 1.008 + 12.011 + 3 × 15.999 ≈ 84.01 mg/mmol",initial:"0.630",units:["g "+na,"mg "+na,"mmol "+na,"mmol Na⁺","mEq Na⁺"],steps:[
 ["1,000","1","630","Grams cancel. A milligram is smaller, so the number increases.",["1","1,000","The factor is upside down. Put grams below milligrams."]],
 ["1","84.01","7.49911","Divide by the mass of one mmol of the whole solid.",["1","22.99","22.99 counts only sodium. Include H, C and all three O atoms."]],
 ["1","1","7.49911","Na has no subscript. One formula unit supplies one sodium ion.",["3","1","The three belongs to oxygen. Count Na only."]],
 ["1","1","7.50","The charge magnitude is one. Round the original calculation to three significant figures.",["2","1","Sodium is Na⁺. Its charge magnitude is one."]]
 ]},
 {label:"Calcium",question:"What mass of CaCl₂·2H₂O contains 12.0 mEq of Ca²⁺?",detail:"CaCl₂·2H₂O · 40.078 + 2 × 35.45 + 2 × 18.015 ≈ 147.01 mg/mmol",initial:"12.0",units:["mEq Ca²⁺","mmol Ca²⁺","mmol "+ca,"mg "+ca],steps:[
 ["1","2","6.00","Two mEq represent one mmol of calcium. Divide 12.0 by two.",["1","1","The superscript 2+ means two units of charge per ion."]],
 ["1","1","6.00","Each formula unit supplies one calcium. The two after Cl counts chloride.",["1","2","Count calcium here. The subscript on Cl counts chloride ions."]],
 ["147.01","1","882","Both waters contribute mass. 6.00 × 147.01 gives 882.06 mg before rounding.",["110.98","1","110.98 mg/mmol leaves out two waters. Use the dihydrate’s molar mass."]]
 ]}
];
export function factors(board,i){
 const [num,den,,why,[a,b,err]]=board.steps[i];
 const top=board.units[i+1],bottom=board.units[i];
 const opts=[
 {top,bottom,num,den,why,correct:true},
 {top:bottom,bottom:top,num:den,den:num,why:"Flip the fraction so "+bottom+" is in the denominator. Then it can cancel."},
 {top,bottom,num:a,den:b,why:err}
 ];
 const offset=(i+(board.label==="Calcium"?2:1))%3;
 return [...opts.slice(offset),...opts.slice(0,offset)];
}

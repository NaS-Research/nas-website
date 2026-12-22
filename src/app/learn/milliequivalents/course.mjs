export const lessons=[
 {tab:"Charge",title:"Count the ion, then count its charge",
  objective:"Compare the charge carried by equal amounts of sodium, calcium and chloride ions.",
  intro:"A lab worksheet gives you the mass of a salt. The answer box asks how much charge one of its ions carries. Think of a ticket roll. You can weigh it, count the tickets or count how many punches the tickets are worth.",
  prompt:"Choose an ion and predict how many punches the tickets are worth. Then switch ions without changing the amount."},
 {tab:"Conversions",title:"Follow the units in both directions",
  objective:"Choose a conversion factor that cancels the unit you have and leaves the unit you need.",
  intro:"Imagine a label on every number. Even when two numbers match, 1 mmol of salt and 1 mmol of sodium describe different things. Carry the name with the unit all the way across the board.",
  prompt:"Start with sodium, then work backward from calcium. Each correct choice crosses out a matching pair."},
 {tab:"Practice",title:"Magnesium chloride hexahydrate",
  objective:"Calculate the milliequivalents of magnesium in a classroom sample and check the units.",
  intro:"Your lab partner has weighed a sample of magnesium chloride hexahydrate. The balance gives you the mass of the entire solid. The worksheet asks for the charge carried by magnesium.",
  prompt:"Work at your own pace. You can ask for one hint at a time or inspect the full calculation.",caseStudy:false}
];
export const teaching={
 charge:{before:[],after:[
  ["Three measurements",["Milligrams (mg) measure mass. Millimoles (mmol) measure an amount of specified particles, such as formula units or ions. Milliequivalents (mEq) count an ion’s amount weighted by its charge magnitude.",
    "The tickets stand for equal groups of ions. Punches stand for charge magnitude. A chloride ion carries a negative charge, but its magnitude is one. A neutral salt can supply both positive and negative ions. Count only the ion the question names."]],
  ["Why the molar mass keeps its number",["A gram contains 1,000 milligrams. A mole contains 1,000 millimoles. Converting both halves of 84.01 g/mol multiplies the top and bottom by the same factor, leaving 84.01 mg/mmol."]]]},
 factors:{before:[],after:[
  ["Which number belongs where?",["A subscript tells you how many of the preceding atoms or groups appear in the formula. A missing subscript means one. A superscript on an ion tells you its charge. In CaCl₂, the subscript counts two chloride ions. In Ca²⁺, the superscript gives calcium’s charge.",
    "Water written after the dot belongs to the solid you weighed. Each formula unit of calcium chloride dihydrate includes two waters. They increase the mass without adding any calcium ions."]],
  ["Estimate before you round",["For sodium, 630 divided by about 84 is about 7½. For calcium, 12 divided by two gives six, and six times about 150 is close to 900 mg. Keep all calculator digits until the final answer, then round to three significant figures."]]]},
 challenge:{before:[],after:[
  ["A final unit check",["Read the answer aloud, including the chemical name. If the question asks for a whole solid, your result should name the exact form you weighed. If it asks for mEq, it should name the ion whose charge you counted."]]]}
};
export const course={
 objectives:lessons.map(l=>l.objective),
 takeaway:"Name the ion. Use the whole salt for mass, the formula for ion count and the magnitude of the ion’s charge for milliequivalents.",
 debrief:["Back at the lab desk","The balance and the answer box describe the same sample. Check what each number counts before you change units."]
};
export const sources=[
 ["IUPAC Gold Book · Equivalent entity","https://goldbook.iupac.org/terms/view/E02192"],
 ["NIST Chemistry WebBook · Sodium bicarbonate","https://webbook.nist.gov/cgi/cbook.cgi?ID=B6000512"],
 ["USP–NF · Calcium chloride dihydrate","https://doi.usp.org/USPNF/USPNF_M11500_03_01.html"],
 ["USP–NF · Magnesium chloride hexahydrate","https://doi.usp.org/USPNF/USPNF_M46710_04_01.html"]
];
export const resources=[
 ["How to Calculate Milliequivalents (mEq) | Part 1: mg, mmol and Ion Charge","https://www.youtube.com/watch?v=YWI4twwpsCE"],
 ["Sodium salts · Sodium bicarbonate","/institute/drug-library/sodium-salts"],
 ["Calcium · Elemental calcium and salt mass","/institute/drug-library/calcium"]
];

const amount=["Millimole (mmol)","One thousandth of a mole. Name what you count, such as formula units of a salt or ions of one element."];
const charge=["Ionic charge","The sign tells you whether the ion is positive or negative. Use its magnitude for this calculation. Na⁺ and Cl⁻ each count once, and Ca²⁺ counts twice."];
const equivalent=["Milliequivalent (mEq)","A unit for the amount of charge carried by a named ion. Multiply its millimoles by the magnitude of its charge."];
const hydrate=["Water of hydration","Water molecules included in the crystal formula. Each adds mass without adding any metal ions. The dot in MgCl₂·6H₂O groups six waters with each formula unit of magnesium chloride."];
const mass=["Molar mass","The mass of one mole. The same numerical value in g/mol gives the mass in mg/mmol. Include every atom in the written formula."];
export const glossary={
 charge:[amount,charge,equivalent,["Valence","An atom’s combining capacity. For these simple ions, the factor you need is the size of the ionic charge, regardless of sign."]],
 factors:[mass,amount,equivalent,hydrate],
 challenge:[["Magnesium ion (Mg²⁺)","One formula unit of magnesium chloride contains one magnesium ion. The subscript 2 on Cl counts chloride ions."],hydrate,mass,charge,equivalent]
};

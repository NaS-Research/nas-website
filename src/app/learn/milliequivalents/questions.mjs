import {sections} from "./catalog.mjs";
// Three alternatives for each objective. Retakes draw one new prompt per objective.
const banks=[
[
 ["The balance reports 125 mg. What has it measured?","Mass","Ion count","Charge magnitude","Milligrams measure the mass on the balance."],
 ["In the ticket analogy, what corresponds to the mass of the salt?","Weighing the roll","Counting punches","Counting tickets","A balance measures mass, before you count any tickets."],
 ["Which label describes the mass of the whole solid?","50 mg NaCl","50 mmol NaCl","50 mEq Na⁺","Look for a mass unit beside the full salt name."],
 ["What do two equal groups of 1 mmol of ions share?","Number of ions","Mass in mg","Total charge magnitude in every case","A millimole fixes the number of particles, regardless of their mass or charge."],
 ["What does each ticket stand for on the board?","1 mmol of ions","1 mg of solid","One individual ion","One ticket represents a counting unit containing many ions."],
 ["What must you name when reporting mmol?","Which particles you counted","Only the sign","Only the sample mass","A millimole may refer to formula units or one type of ion."],
 ["For 1 mmol of Ca²⁺, how many mEq of calcium?","2","1","0.5","Calcium carries two charge units per ion."],
 ["Which amount carries twice the charge magnitude of 1 mmol Na⁺?","1 mmol Ca²⁺","1 mmol Cl⁻","0.5 mmol Ca²⁺","Calcium has magnitude two. One mmol of calcium supplies two mEq."],
 ["Three tickets each have two punches. How many mEq does that represent?","6","3","1.5","Multiply three mmol by two mEq per mmol."],
 ["What charge magnitude do you use for Cl⁻?","1","−1","0","Use the absolute size of the charge."],
 ["Which ion contributes 1 mEq per mmol like Na⁺?","Cl⁻","Ca²⁺","Mg²⁺","Chloride and sodium have opposite signs but equal charge magnitudes."],
 ["How many mEq of Cl⁻ are in 4 mmol of Cl⁻?","4","−4","8","Multiply four by the magnitude of minus one."],
 ["A salt is neutral. What does that tell you?","Opposite charges balance overall.","It contains no ions.","Its sodium must be zero mEq.","The individual ions still carry charge."],
 ["Why keep chloride out of a calculation asking for calcium mEq?","Only calcium is named.","Chloride has no charge.","Chloride has no mass.","Calculate the charge carried by the named ion."],
 ["What does the subscript two in CaCl₂ count?","Chloride ions","Calcium ions","Waters","The subscript follows Cl."],
 ["84.01 g/mol is how many mg/mmol?","84.01","84,010","0.08401","Both the mass and amount units change by a factor of 1,000."],
 ["Why does g/mol keep its number in mg/mmol?","Both numerator and denominator scale by 1,000.","Only grams change.","Ion charge cancels mass.","Scaling both parts of a ratio equally preserves its value."],
 ["Which units convert mmol of salt to mg of salt by multiplication?","mg/mmol","mmol/mg","mEq/mmol","The denominator must cancel mmol of the same salt."]
],
[
 ["Which factor converts g to mg?","1,000 mg / 1 g","1 g / 1,000 mg","1 mg / 1,000 g","Grams cancel in the denominator."],
 ["What is 0.420 g in mg?","420 mg","42 mg","4,200 mg","Multiply by 1,000."],
 ["What is 735 mg in grams?","0.735 g","7.35 g","735,000 g","Divide by 1,000 to convert to grams."],
 ["What mass belongs in the denominator when converting mg NaHCO₃ to mmol NaHCO₃?","84.01 mg NaHCO₃","22.99 mg Na⁺","1 mg NaHCO₃","One mmol of the whole salt weighs 84.01 mg."],
 ["What does 22.99 leave out if used as the molar mass of NaHCO₃?","H, C and O","Only sodium","Only oxygen","It describes just the sodium contribution."],
 ["About how many mmol are in 252 mg NaHCO₃ at 84.01 mg/mmol?","3","0.33","252","252 divided by about 84 is about three."],
 ["How many Na⁺ ions does one NaHCO₃ formula unit supply?","1","3","0","Na has no written subscript, so its count is one."],
 ["Which factor changes the substance from salt to sodium ion?","1 mmol Na⁺ / 1 mmol NaHCO₃","1 mEq Na⁺ / 1 mmol Na⁺","84.01 mg NaHCO₃ / 1 mmol NaHCO₃","The salt is below and the ion is above."],
 ["Why can the number stay the same from mmol NaHCO₃ to mEq Na⁺?","Both the count and charge factors are one.","All ions are monovalent.","Molar mass is one.","There is one sodium per formula unit with charge magnitude one."],
 ["How many mmol Ca²⁺ correspond to 8.00 mEq Ca²⁺?","4.00","16.0","8.00","Divide by two mEq per mmol."],
 ["Which fraction converts mEq Ca²⁺ to mmol Ca²⁺?","1 mmol / 2 mEq","2 mEq / 1 mmol","2 mmol / 1 mEq","Two mEq of calcium correspond to one mmol."],
 ["What does the superscript in Ca²⁺ tell you?","Charge per calcium ion","Count of calcium ions","Water count","Use two as the charge magnitude."],
 ["What do the two waters change in CaCl₂·2H₂O?","Mass per mmol of salt","Calcium charge","Calcium count","The water is part of the solid but adds no calcium."],
 ["How many mmol of calcium are in 3 mmol CaCl₂·2H₂O?","3","6","1.5","Each formula unit supplies one calcium ion."],
 ["What happens if you use the dry salt’s smaller molar mass to calculate the required hydrate mass?","The mass comes out too low.","The mass comes out too high.","The mass is unchanged.","For the same mmol, a smaller mass per mmol gives a smaller result."],
 ["Round 882.06 mg to three significant figures.","882 mg","882.1 mg","880 mg","The fourth significant digit is zero."],
 ["What does the final mass in the calcium example describe?","Calcium chloride dihydrate","Elemental calcium","Chloride alone","The molar mass converts a salt amount to the mass of that hydrate."],
 ["When should you round during a chain of factors?","At the end","After each factor","Before multiplying by charge","Keeping full precision limits rounding error."]
],
[
 ["Which name matches MgCl₂·6H₂O?","Magnesium chloride hexahydrate","Magnesium chloride dihydrate","Anhydrous magnesium chloride","The six waters identify the hexahydrate."],
 ["Which molar mass fits MgCl₂·6H₂O?","203.30 mg/mmol","95.21 mg/mmol","24.305 mg/mmol","The solid includes magnesium, chloride and six waters."],
 ["Where does the six belong in MgCl₂·6H₂O?","Water","Magnesium","Chloride","The six multiplies the water after the dot."],
 ["A sample contains 2 mmol MgCl₂·6H₂O. How many mmol Mg²⁺?","2","4","12","There is one magnesium per formula unit."],
 ["What is the magnesium count in one MgCl₂·6H₂O formula unit?","1","2","6","There is no subscript after Mg."],
 ["Which amount equals 3 mmol of Mg²⁺ expressed as mEq?","6 mEq","3 mEq","1.5 mEq","Three mmol times two mEq per mmol gives six."],
 ["A learner labels 4.50 mmol Mg²⁺ as 4.50 mEq. Which step is missing?","Multiply by two.","Divide by two.","Multiply by six.","Each magnesium ion has two charge units."],
 ["How many mmol of Mg²⁺ correspond to 10 mEq of Mg²⁺?","5","10","20","Going backward, divide by the charge magnitude."],
 ["What unit remains after mg of a salt is divided by mg/mmol of the same salt?","mmol of salt","mEq of ion","mg of ion","Only the mass units cancel."],
 ["One mmol of CaCl₂·2H₂O supplies how many mmol Cl⁻?","2","1","4","The chloride subscript is two."],
 ["How many mEq of chloride come from 3 mmol MgCl₂·6H₂O?","6","−6","12","Three times two chloride ions times magnitude one gives six."],
 ["Why do 1 mmol CaCl₂ and 1 mmol CaCl₂·2H₂O supply the same amount of chloride?","Both contain two chloride ions per formula unit.","Their masses are identical.","The waters add chloride.","The hydrate changes mass without changing the chloride count."],
 ["Which factor accounts for Na in Na₂SO₄?","2 mmol Na⁺ / 1 mmol Na₂SO₄","1 mmol Na⁺ / 2 mmol Na₂SO₄","4 mmol Na⁺ / 1 mmol Na₂SO₄","The subscript after Na is two."],
 ["What charge magnitude is used for Na⁺ in Na₂SO₄?","1","2","4","The count of sodium ions is separate from the charge on each ion."],
 ["How many mmol of Na₂SO₄ provide 8 mEq of sodium?","4","8","16","Each mmol of salt provides two mmol of monovalent sodium."],
 ["Which is a plausible estimate for mmol in 800 mg of a salt at 200 mg/mmol?","4","0.25","400","Mass divided by mass per mmol gives the salt amount."],
 ["Which answer fits a question asking for milliequivalents of magnesium?","5.00 mEq Mg²⁺","5.00 mmol Mg²⁺","5.00 mg MgCl₂·6H₂O","Check both the unit and the named substance."],
 ["If a salt has one divalent cation per formula unit, how many mEq of that cation come from 2.50 mmol of salt?","5.00","2.50","1.25","Multiply 2.50 by the ion count of one and the charge factor of two."]
]
];
export const questions=Object.fromEntries(sections.map((id,j)=>[id,banks[j].map(([question,key,a,b,rationale],i)=>{
 const answer=(i+j+Math.floor(i/3))%3,choices=[a,b];
 choices.splice(answer,0,key);
 return {id:"meq-"+id+"-"+i,topic:Math.floor(i/3),question,choices,answer,rationale,why:[]};
})]));

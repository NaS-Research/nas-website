export const magnesium="MgCl₂·6H₂O",calcium="CaCl₂·2H₂O",sodium="NaHCO₃";
export const problems=[
 {name:"Magnesium chloride hexahydrate",salt:magnesium,ion:"Mg²⁺",mass:203.30,grams:"0.915",mg:915,count:1,z:2,anhydrous:95.21,element:24.305},
 {name:"Chloride in a dihydrate",salt:calcium,ion:"Cl⁻",mass:147.01,mg:588,count:2,z:1,anhydrous:110.98,element:35.45},
 {name:"Reverse the magnesium calculation",salt:magnesium,ion:"Mg²⁺",mass:203.30,meq:"4.00",count:1,z:2,anhydrous:95.21,element:24.305},
 {name:"Sodium in sodium sulfate",salt:"Na₂SO₄",ion:"Na⁺",mass:142.04,mg:355,count:2,z:1,element:22.99}
];
export function calculate(p){
 const reverse=!!p.meq;
 const salt=reverse?Number(p.meq)/p.z/p.count:p.mg/p.mass;
 const ions=salt*p.count;
 const result=reverse?salt*p.mass:ions*p.z;
 const target=reverse?"mg "+p.salt:"mEq "+p.ion;
 const units=[target,"mmol "+p.salt,"mmol "+p.ion,reverse?"mg "+p.ion:"mEq "+p.salt,reverse?"g "+p.salt:"mg "+p.salt];
 const unit=p.mass.toFixed(2)+" mg/mmol";
 const hints=reverse?[
  "From mEq to mmol of the ion, divide by the charge magnitude.",
  "Each formula unit supplies "+p.count+" "+p.ion+" ion"+(p.count===1?".":"s.")+" Divide the ion amount by this count.",
  "Multiply the salt amount by "+unit+" for the complete solid."
 ]:[
  (p.grams?"Convert grams to milligrams first. ":"")+"Divide the mass in mg by "+unit+" for the whole salt.",
  "Read the formula. One formula unit supplies "+p.count+" "+p.ion+" ion"+(p.count===1?".":"s.")+" Multiply mmol of salt by this count.",
  "Each mmol of "+p.ion+" contributes "+p.z+" mEq. Multiply the ion amount by "+p.z+"."
 ];
 const work=reverse?[
  p.meq+" mEq "+p.ion+" ÷ "+p.z+" = "+ions.toPrecision(3)+" mmol "+p.ion,
  ions.toPrecision(3)+" mmol "+p.ion+" ÷ "+p.count+" = "+salt.toPrecision(3)+" mmol "+p.salt,
  salt.toPrecision(3)+" mmol "+p.salt+" × "+unit+" = "+result.toFixed(2)+" mg "+p.salt
 ]:[
  ...(p.grams?[p.grams+" g × 1,000 mg/g = "+p.mg+" mg "+p.salt]:[]),
  p.mg+" mg "+p.salt+" ÷ "+unit+" ≈ "+salt.toPrecision(6)+" mmol "+p.salt,
  "Multiply by "+p.count+" for the ion count → "+ions.toPrecision(6)+" mmol "+p.ion,
  "Multiply by "+p.z+" for charge magnitude → "+result.toPrecision(6)+" mEq "+p.ion
 ];
 return {result,target,rounded:result.toPrecision(3),units,hints,work,salt,ions};
}
const tidy=s=>s.normalize("NFKC").replace(/[−–]/g,"-").replace(/[\s^]/g,"").replace(/[⋅*.]/g,"·").toLowerCase();
export function assess(p,raw,choice){
 const {target,result,rounded,salt,ions}=calculate(p);
 const m=raw.trim().match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?)\s*(.*)$/i);
 const n=m?Number(m[1].replace(",",".")):NaN;
 const fail=message=>({message,ok:false});
 if(!Number.isFinite(n))return fail("Enter a number first, then choose its unit and substance.");
 const unit=tidy(m[2]||choice);
 if(!unit)return fail("Choose the unit and substance for your answer.");
 const bare=tidy(target.split(" ")[0]);
 if(m[2]&&choice&&unit!==tidy(choice)&&unit!==tidy(choice.split(" ")[0]))
   return fail("Your typed unit and the selected unit or substance disagree. Make them match or enter just the number.");
 const named=tidy(p.meq?p.salt:p.ion);
 const unitOK=unit===tidy(target)||unit===bare&&tidy(choice)===tidy(target);
 if(!unitOK){
   if(p.anhydrous&&unit.includes(tidy(p.salt.split("·")[0]))&&!unit.includes("·")&&p.meq)return fail("The solid includes water. Choose the complete hydrate formula.");
   if(unit.startsWith(bare)&&unit!==bare)return fail("Check the substance. The question asks for "+(p.meq?"the whole salt "+p.salt:"the named ion "+p.ion)+".");
   if(!unit.endsWith(named)&&unit.includes(tidy(p.salt))&&!p.meq)return fail("You have the salt amount. Convert to the named ion, then account for its charge.");
   return fail("Check the unit. The target is "+target+".");
 }
 const near=x=>Math.abs(n-x)<=Math.abs(x)*.005;
 // Accept the unrounded value or the same result rounded to at least three significant figures.
 const matches=Array.from({length:10},(_,i)=>Number(result.toPrecision(3+i))).includes(n);
 if(Math.abs(n-result)<1e-10||matches)
   return {ok:true,message:"Correct. To three significant figures, "+rounded+" "+target+"."};
 if(near(result*1000)||near(result/1000))return fail("Check the mass conversion. There are 1,000 mg in 1 g.");
 if(p.anhydrous&&near(result*(p.meq?p.anhydrous/p.mass:p.mass/p.anhydrous)))return fail("That fits the salt without water. Include the waters in the hydrate’s molar mass.");
 if(near(result*(p.meq?p.element/p.mass:p.mass/p.element)))return fail("Use the mass of the whole salt. The elemental mass belongs to the ion alone.");
 if(p.count===2&&near(salt))return fail("You have mmol of salt. There are two "+p.ion+" ions per formula unit.");
 if(p.z===2&&(near(ions)||near(result*2)||near(result*4)||near(result/4)))
   return fail(p.meq?"To undo the charge factor, divide mEq by two before converting to mass.":"Check the charge factor. Each mmol of "+p.ion+" contributes two mEq.");
 if(n<0)return fail("Use the magnitude of the charge, even for a negative ion.");
 return fail("Trace the units in order. Keep the full calculator value until the last step.");
}

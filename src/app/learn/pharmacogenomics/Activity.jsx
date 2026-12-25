"use client";
import {Enzyme, Consent, UseCase} from "./Additional";
import {RouteFilm} from "./RouteFilm";
import {useState} from "react";

function Choices({label,items,selected,onChange}) {
 return <div className="pg-choices" role="group" aria-label={label}>{items.map((t,i)=>
   <button key={t} type="button" aria-pressed={i===selected} onClick={()=>onChange(i)}>{t}</button>)}</div>;
}

function Activation(){
 const [slow,setSlow]=useState(0);
 return <section className="pg-board" aria-labelledby="pg-activate">
  <h2 id="pg-activate">How clopidogrel becomes active</h2>
  <p>Clopidogrel helps prevent blood clots. The body has to turn some of it into an active form. A protein called CYP2C19 helps with that step. A difference in the gene for this protein can make the step less efficient.</p>
  <Choices label="Compare activation" items={["Typical activation","Reduced activation"]} selected={slow} onChange={setSlow}/>
  <Enzyme slow={slow}/>
  <p role="status">{slow?"With less efficient activation, the body makes less active medicine from the same starting amount.":"Some of the medicine becomes active. Now try reduced activation. What happens to the gold dots?"}</p>
 </section>
}

const routes=[
 {name:"Clinic test",chain:["Clinic","Lab","Care team"],action:"Discard the swab",intro:"Suppose the lab sends the report, then discards the swab. Would the team still have a copy?",items:[
 ["Swab","At the lab","Discarded"],["Report","In her record","Still in her record"],["Test account","No separate account","No separate account"]],
 result:"Yes. The lab discarded the physical sample. The clinic still has a copy of the report that may help with later care."},
 {name:"Consumer test",chain:["Home kit","Company’s lab","Simone’s account"],action:"Close the account",intro:"Imagine a company says only, “We closed your account.” Can Simone tell whether it also destroyed her sample?",items:[
 ["Swab","At the lab","Unknown"],["Report","In her account","Copies unknown"],["Test account","Open","Closed"]],
 result:"No. She knows only that the account closed. She can ask separately about destroying the swab, deleting stored DNA data and keeping copies of the report."}
];
function Route(){
 const [path,setPath]=useState(0),[done,setDone]=useState(false);
 const r=routes[path];
 return <section className="pg-board" aria-labelledby="pg-path">
 <h2 id="pg-path">Same swab, different paths</h2>
 <Choices label="How the test is ordered" items={routes.map(r=>r.name)} selected={path} onChange={i=>{setPath(i);setDone(false)}}/>
 <RouteFilm consumer={!!path}/>
 <div className="pg-after"><div><dl className="pg-list">{r.items.map(([item,start,end])=><div key={item}><dt>{item}</dt><dd className={done?'changed':''}>{done?end:start}</dd></div>)}</dl></div><div>
 <p aria-live="polite">{r.intro}</p>
 <div className="pg-choices"><button type="button" className="pg-go" onClick={()=>setDone(!done)}>{done?"Reset":r.action}</button></div>
 <p role="status">{done?r.result:""}</p></div></div>
 <Consent/>
 </section>
}
const cases=[
 ["Clinic","Simone’s covered clinic wants to send her result to a specialist treating her. Which law sets privacy rules for this sharing?",0,"HIPAA can allow sharing for treatment, and some sharing for payment, without a separate authorization. That does not mean the public can see her record."],
 ["Employer","A private company with 40 employees wants to turn down an applicant because of her DNA test. Which law addresses that hiring decision?",1,"GINA generally bars covered employers from using genetic information to decide who gets hired or fired. Most U.S. employers with at least 15 employees are covered."],
 ["Health plan","A covered health insurer wants to charge Simone more based on a genetic result alone. Which law addresses this use?",1,"GINA generally bars covered health insurers from using genetic information to set premiums or decide eligibility. Whether a plan pays for a particular test is a separate issue."],
 ["Life insurance","Does GINA’s health insurance protection apply to life insurance?",2,"Life, disability and long-term care insurance fall outside GINA’s health insurance protections. Some states add protections."]];

function Rules(){
 const [at,move]=useState(0),[answers,set]=useState({});
 const [,q,key,reason]=cases[at],choice=answers[at];
 return <section className="pg-board" aria-labelledby="pg-rules">
 <h2 id="pg-rules">Who is making the decision?</h2>
 <p><strong>HIPAA</strong> sets rules for how covered organizations handle identifiable health information, including genetic results. <strong>GINA</strong>, the Genetic Information Nondiscrimination Act, limits how employers and health insurers can use genetic information.</p>
 <Choices label="Try a situation" items={cases.map(c=>c[0])} selected={at} onChange={move}/>
 <div className="pg-art" key={at}>
  <p className="rs-eyebrow">Case {at+1} of 4</p>
  <UseCase actor={cases[at][0]} at={at}/>
  <h3 aria-live="polite">{q}</h3>
  <Choices label="Choose the best answer" items={at===3?["Yes, all insurance","Only for a clinic test","No, it falls outside"] :["HIPAA","GINA"]} selected={choice} onChange={i=>set({...answers,[at]:i})}/>
  <p role="status">{choice!=null&&<><strong>{choice===key?"That’s right. ":"Look again. "}</strong>{reason}</>}</p>
 </div>
 </section>
}
export default function Activity({id}){return id==="report"?<Activation/>:id==="access"?<Route/>:<Rules/>}

"use client";
import {glossary} from "./course.mjs";
import {useLayoutEffect,useRef,useState} from "react";
import {assess,calculate,problems} from "./math.mjs";
import {boards,factors} from "./boards.mjs";

function Tabs({labels,selected,choose,name}){
 return <div role="group" aria-label={name} className="mq-tabs">{labels.map((label,i)=>
   <button key={label} aria-pressed={selected===i} onClick={()=>choose(i)}>{label}</button>)}</div>;
}

function Tickets(){
 const [i,set]=useState(0);
 const [n,count]=useState(2);
 const [guess,predict]=useState(null);
 const [ion,z,explain]=[
  ["Na⁺",1,"Sodium carries one positive charge per ion."],
  ["Ca²⁺",2,"Calcium carries two positive charges per ion."],
  ["Cl⁻",1,"Chloride carries a negative charge. Its magnitude is one."]
 ][i];
 const correct=guess===n*z;
 return <div className="mq">
  <Tabs name="Choose the ion" labels={["Sodium","Calcium","Chloride"]} selected={i} choose={j=>{if(i!==j){set(j);predict(null)}}}/>
  <section className="mq-board mq-counter">
   <label>Amount of {ion} <input aria-label="Number of millimoles" aria-valuetext={n+" millimoles"} type="range" style={{"--v":(n-1)*100/3+"%"}} min="1" max="4" value={n} onChange={e=>{count(+e.target.value);predict(null)}}/>{n} mmol</label>
   <div className="mq-tickets" aria-hidden="true">
    {Array.from({length:n},(_,k)=><div key={k} style={{"--ticket":k}}>
     <b key={ion}>{ion}</b><small>1 mmol</small>
     <span>{correct?Array.from({length:z},(_,j)=><i key={j} style={{"--punch":k*z+j}}/>):<em>?</em>}</span>
    </div>)}
   </div>
   <h2>How many punches in all?</h2>
   <p>Each ticket represents 1 mmol of ions. Each punch is worth 1 mEq.</p>
   <div role="group" aria-label="Predict total punches" className="mq-tabs mq-predict">
    {(i===2?[-n,n,2*n]:[n,2*n,3*n]).map(a=>
     <button key={a} aria-pressed={guess===a} onClick={()=>predict(a)}>{a<0?"−"+n:a} mEq</button>)}
   </div>
   <div role="status" aria-atomic="true">
    {correct?<><div className="mq-equation"><span>{n} mmol {ion} × {z}</span> <strong>= {n*z} mEq {ion}</strong></div>
     <p>Correct. {explain} Keep the amount fixed and change the ion to compare.</p></>:
     guess!==null?<p className="mq-note">{guess<0?"The minus sign tells you the charge is negative. Count punches using the magnitude, which is positive.":explain+" Count the punches on one ticket, then multiply by "+n+"."}</p>:null}
   </div>
  </section>
  <h2>The conversion path</h2>
  <ol className="mq-path">{["mg of salt","mmol of salt","mmol of ion","mEq of ion"].map((u,j)=><li key={u}><span>{u}</span>{j<3&&<small>↔ {["Molar mass","Ions per formula unit","Charge magnitude"][j]}</small>}</li>)}</ol>
 </div>;
}

function Fraction({f,cancel=false}){
 return <span className="mq-frac">
  <span>{f.num} {f.top}</span><span className="mq-hidden"> divided by </span>
  <span>{f.den} <span className={cancel?"mq-cross":""}>{f.bottom}</span></span>
 </span>;
}

function Hydrate({form,choose}){
 return <div className="mq-hydrate">
  <h3>Which solid did we weigh?</h3>
  <p>One formula unit of calcium chloride contains one calcium ion. Select a solid to compare the mass of 6.00 mmol.</p>
  <Tabs labels={["Anhydrous","Dihydrate"]} selected={form} choose={choose} name="Form of calcium chloride"/>
  <div className="mq-compare">
   <svg viewBox="0 0 330 104" aria-hidden="true" className="mq-ions">
    <g fill="#f2cd92"><circle cx="32" cy="40" r="26"/></g>
    <g fill="#86dfcc"><circle cx="91" cy="40" r="22"/><circle cx="143" cy="40" r="22"/></g>
    <g textAnchor="middle" fontSize="16" fontWeight="600" fill="#102020">
     <text x="32" y="46">Ca²⁺</text><text x="91" y="46">Cl⁻</text><text x="143" y="46">Cl⁻</text>
    </g>
    <path d="M7 73v4h156v-4" stroke="#7ba39d" fill="none"/>
    <text x="85" y="97" textAnchor="middle" fill="#deebe8" fontSize="13">CaCl₂</text>
    <circle cx="186" cy="40" r="3" fill="#e6ecea"/>
    {[232,294].map((x,k)=><g key={x} transform={"translate("+x+" 40)"}>
     <circle r="25" fill="none" stroke="#86b8df" strokeDasharray="3 4"/>
     {form===1&&<g className="mq-water" style={{"--water":k}}>
      <circle r="26" fill="#b0daff"/><text y="5" textAnchor="middle" fill="#081827" fontSize="15" fontWeight="600">H₂O</text>
     </g>}
    </g>)}
    <text x="263" y="97" textAnchor="middle" fontSize="13" fill="#b0daff">{form===1?"2 H₂O":form===0?"No water":"Water?"}</text>
   </svg>
   <div className="mq-masses" aria-live="polite" aria-atomic="true">
    <b>6.00 mmol Ca²⁺ in either sample</b>
    {form===null?<p>Which formula includes two waters?</p>:<>
     <div className="mq-bar" aria-hidden="true"><span/><i className={form===1?"mq-filled":""}/></div>
     <strong key={form}>{form===1?"147.01 mg/mmol · CaCl₂·2H₂O":"110.98 mg/mmol · CaCl₂"}</strong>
     <p>{form===0?"That would give 665.88 mg of anhydrous salt. Our sample includes two waters. Try the dihydrate.":"Correct. The two waters add 36.03 mg per mmol of salt. The calcium count stays the same."}</p>
    </>}
   </div>
  </div>
 </div>;
}

function Worked({board}){
 const [i,advance]=useState(0);
 const [form,select]=useState(null);
 const [miss,wrong]=useState(null);
 const heading=useRef(null);
 const action=useRef("");
 const message=useRef(null);
 useLayoutEffect(()=>{
   if(miss===null)return;
   const el=message.current;
   const target=el.nextElementSibling?.classList.contains("mq-flip")?el.nextElementSibling:el;
   if(target.getBoundingClientRect().bottom>innerHeight-24)target.scrollIntoView({block:"nearest",behavior:"instant"});
 },[miss]);
 useLayoutEffect(()=>{
   if(!action.current)return;
   const h=heading.current;
   h.focus({preventScroll:true});
   const anchor=action.current==="forward"?h.previousElementSibling:h;
   if(anchor.getBoundingClientRect().top<64 || h.getBoundingClientRect().top>innerHeight*.5)
     anchor.scrollIntoView({block:"start",behavior:"instant"});
   action.current="";
 },[i]);
 function move(j){
  if(j<2)select(null);
  wrong(null);action.current=j>i?"forward":"back";advance(j);
 }
 const done=i===board.steps.length;
 const calcium=board===boards[1];
 const compare=calcium&&i===2;
 const choices=done?[]:factors(board,i);
 const failed=choices[miss];
 const reciprocal=failed&&failed.top===board.units[i];
 return <>
  <h2>{board.question}</h2>
  <p className="mq-mass">{board.detail}</p>
  <div className="mq-board mq-work">
   {board.steps.slice(0,i).map((step,k)=>{
     const factor=factors(board,k).find(f=>f.correct);
     const approximate=calcium?k===2:k>=1;
     return <div className="mq-line" key={k}>
      <div className="mq-product">
       <span>{k?board.steps[k-1][2]:board.initial} <span className="mq-cross">{board.units[k]}</span></span>
       <span>×</span><Fraction f={factor} cancel/>
       <strong>{approximate?"≈":"="} {step[2]} {board.units[k+1]}</strong>
      </div><p>{step[3]}</p>
     </div>;
   })}
   <h3 tabIndex={-1} ref={heading}>{done?"Final answer":compare?"Choose the salt":"Step "+(i+1)+" of "+board.steps.length}</h3>
   {!compare&&<div key={i} className="mq-equation">{i?board.steps[i-1][2]:board.initial} <strong className={done?"":"mq-active"}>{board.units[i]}</strong></div>}
   {compare&&<Hydrate form={form} choose={j=>{select(j);wrong(null)}}/>}
   {!done&&(!compare||form===1)&&<>
    {compare&&<div className="mq-equation">6.00 <strong className="mq-active">{board.units[i]}</strong></div>}
    <p>Which factor cancels the highlighted unit and leaves <strong>{board.units[i+1]}</strong>?</p>
    <div className="mq-factors">{choices.map((f,j)=>
     <button key={i+"-"+j} aria-label={f.num+" "+f.top+" divided by "+f.den+" "+f.bottom}
      aria-pressed={miss===j} onClick={()=>f.correct?move(i+1):wrong(j)}><Fraction f={f}/></button>)}</div>
   </>}
   <div className="mq-feedback" ref={message} role="status" aria-atomic="true">
    {failed?<span>{reciprocal?"Both copies of "+board.units[i]+" are on top. ":""}{failed.why}</span>:
     done?"Both the unit and the substance match the question.":i>0?<span className="mq-hidden">{board.units[i-1]} cancels. {board.steps[i-1][2]} {board.units[i]}. {board.steps[i-1][3]}</span>:null}
   </div>
   {reciprocal&&<button className="mq-flip" onClick={()=>move(i+1)}>Flip this factor and apply</button>}
   {i>0&&<div className="mq-actions"><button onClick={()=>move(i-1)}>Undo step</button><button onClick={()=>move(0)}>Start over</button></div>}
  </div>
  {calcium&&done&&<div className="mq-bridge">
   <h3>From calcium to magnesium</h3>
   <p>Keep the count on the left separate from the water on the right.</p>
   <div className="mq-compare-row"><b>CaCl₂</b> · 2H₂O <span aria-hidden="true"><i/><i/></span></div>
   <div className="mq-compare-row"><b>MgCl₂</b> · 6H₂O <span aria-hidden="true">{Array.from({length:6},(_,k)=><i key={k} style={{"--water":k}}/>)}</span></div>
   <p>Each blue dot represents one water molecule. Both formulas contain one metal ion. In practice, start with the mass of the entire hydrate and work toward charge.</p>
  </div>}
 </>;
}

function Board(){
 const [i,set]=useState(0);
 return <div className="mq"><Tabs name="Worked example" labels={boards.map(b=>b.label)} selected={i} choose={set}/>
  <Worked key={i} board={boards[i]}/>
  <p>Intermediate values are shortened for display. Keep full precision in your calculations.</p>
 </div>;
}

function Exercise({p}){
 const [value,type]=useState(""),[unit,select]=useState(""),[hint,add]=useState(0);
 const [result,set]=useState(null),[shown,show]=useState(false);
 const {rounded,target,units,hints,work}=calculate(p);
 const list=units.slice();
 list.splice((problems.indexOf(p)+2)%5,0,list.shift());
 const ask=p.meq?"What mass of "+p.salt+" in mg contains "+p.meq+" mEq of "+p.ion+"?":
 "How many mEq of "+p.ion+" does "+(p.grams?p.grams+" g":p.mg+" mg")+" of "+p.salt+" supply?";
 return <section className="mq-board">
   <h3>{p.name}</h3><h2>{ask}</h2>
   <p>{p.salt} · {p.mass.toFixed(2)} mg/mmol</p>
   <form onSubmit={e=>{e.preventDefault();set(assess(p,value,unit))}}>
    <label>Your answer<input type="text" inputMode="decimal" autoComplete="off" value={value} onChange={e=>{type(e.target.value);set(null)}}/></label>
    <label>Unit and substance<select value={unit} onChange={e=>{select(e.target.value);set(null)}}>
     <option value="">Choose a unit</option>{list.map(u=><option key={u}>{u}</option>)}</select></label>
    <button className="rs-button" type="submit">Check answer</button>
   </form>
   <div className="mq-feedback" role="status">{result?.message}</div>
   <div className="mq-actions">
    {hint<3&&<button onClick={()=>add(hint+1)}>{hint?"Next hint":"Show a hint"}</button>}
    <button aria-expanded={shown} onClick={()=>show(!shown)}>{shown?"Hide solution":"Show solution"}</button>
    <button onClick={()=>{type("");select("");add(0);show(false);set(null)}}>Reset</button>
   </div>
   <ol aria-live="polite">{hints.slice(0,hint).map(h=><li key={h}>{h}</li>)}</ol>
   {shown&&<div className="mq-solution"><ol>{work.map(line=><li key={line}>{line}</li>)}</ol><strong>{rounded} {target}</strong></div>}
 </section>;
}
function Practice(){
 const [i,set]=useState(0);
 return <div className="mq">
   <p>Use three significant figures for final answers. These are classroom samples.</p>
   <Exercise p={problems[0]}/>
   <h2>Try a different salt or ion</h2>
   <Tabs name="Transfer problem" labels={["Chloride","Reverse","Sodium"]} selected={i} choose={set}/>
   <Exercise key={i} p={problems[i+1]}/>
 </div>;
}
export default function Activity({id}){
 return <>
   {id==="charge"?<Tickets/>:id==="factors"?<Board/>:<Practice/>}
   <details className="mq-glossary">
     <summary>Key terms for this lesson</summary>
     <dl>{glossary[id].map(([term,meaning])=>
       <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
   </details>
 </>;
}

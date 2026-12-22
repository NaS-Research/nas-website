"use client";
import {useEffect,useRef,useState} from "react";
import ClearanceLab from "./ClearanceLab";
import {MEDIA_ROOT as modulePath} from "./catalog.mjs";
const PATH=modulePath+"/media";

function Scene({clip,poster,caption}){
  const video=useRef(null);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const node=video.current;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    // Only a deliberate activation starts playback, even on return to a lesson.
    const stop=()=>node.pause();
    const onVisibility=()=>{if(document.hidden)stop()};
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)stop();
    });
    observer.observe(node);
    reduce.addEventListener("change",stop);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{
      observer.disconnect();
      reduce.removeEventListener("change",stop);
      document.removeEventListener("visibilitychange",onVisibility);
      stop();
    };
  },[]);
  function toggleMotion(){
    const node=video.current;
    if(node.paused)node.play().catch(()=>setPlaying(false));
    else node.pause();
  }
  return <figure className="rx-scene">
    <button type="button" aria-label={(playing?"Stop clip. ":"Play clip. ")+caption} onClick={toggleMotion}>
      <video ref={video} muted loop playsInline preload="none" poster={PATH+"/"+poster+".webp"} src={PATH+"/"+clip+".mp4"}
        disablePictureInPicture disableRemotePlayback aria-hidden="true"
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
    </button>
    <figcaption>{caption} <span aria-hidden="true">{playing?"Select the clip to stop.":"Select the clip to play."}</span></figcaption>
  </figure>;
}
function Decide({title,options}){
  const [pick,select]=useState(null);
  return <section className="rx-choice">
    <h3>{title}</h3>
    <div className="rx-options">{options.map(([label,,ok],i)=><button key={label} aria-pressed={pick===i} onClick={()=>select(i)}>
      <span>{pick===i?(ok?"✓":"↺"):String.fromCharCode(i+65)}</span>{label}
    </button>)}</div>
    <div aria-live="polite">{pick!==null&&<p className="rx-insight">{options[pick][1]}</p>}</div>
  </section>;
}
function Switch({options,value,onChange,label}){
 return <div className="rx-tabs" role="group" aria-label={label}>{options.map((item,i)=><button key={item} aria-pressed={i===value} onClick={()=>onChange(i)}>{item}</button>)}</div>
}
function Pickup(){
  const [open,show]=useState(false);
  const [found,set]=useState([]);
  const [mistake,explain]=useState("");
  function reveal(i,word){
    if(word!=="Acetaminophen"){explain("That describes how the product is sold or what it does. Find the substance that produces the effect.");return}
    explain("");
    set([...new Set([...found,i])]);
  }
  return <>
    <div className="rx-split">
      <Scene clip="pickup" poster="counter" caption="Maya adds an over-the-counter cold medicine to the counter."/>
      <div><h2>What would you turn over?</h2><p>The fronts say “Prescription” and “Cold medicine.” Look for the substance that produces an effect in both products.</p>
      <button className="rs-button" aria-expanded={open} onClick={()=>{show(!open);set([]);explain("")}}>{open?"Start over":"Turn both boxes around"}</button></div>
    </div>
    {open&&<section className="rx-block">
      <h3>Pick the matching ingredient on each label.</h3>
      <div className="rx-packages">{[["Prescription","Prescription only","Acetaminophen","Pain relief"],["Drug Facts","Acetaminophen","Pain reliever / fever reducer","Over the counter"]].map(([name,...words],i)=>
        <div key={name} role="group" aria-label={name}><strong>{name}</strong>
          {words.map(word=><button key={word} aria-pressed={found.includes(i)&&word==="Acetaminophen"} onClick={()=>reveal(i,word)}>{word}</button>)}
        </div>)}</div>
      <p className="rx-small">Selected label details for this fictional case. The packaging omits dosing information.</p>
      <p aria-live="polite" className="rx-insight">{found.length===2?"Both contain acetaminophen. Check how much Maya already took and when, then clarify the order before dispensing.":mistake||(found.length?"Now find the same ingredient on the other package.":"Look past the differences in color and wording.")}</p>
      {found.length===2&&<img className="rx-wide" src={PATH+"/labels.webp"} alt="Both cartons identify acetaminophen. The cold product lists it under Active ingredient."/>}
    </section>}
  </>;
}
function Clearance(){
  return <>
    <div className="rx-split">
      <Scene clip="rounds" poster="kidney" caption="The example eGFR trend falls. The infusion order comes up for review."/>
      <Decide title="What would help explain whether the kidney change could cause buildup?" options={[
        ["How much fluid the bag holds","Bag volume helps when preparing an infusion. It cannot tell you whether the kidneys remove the active drug."],
        ["How this drug leaves the body","Right. If the kidneys remove much of it, the change may affect exposure.",true],
        ["How well the patient tolerated yesterday’s dose","Yesterday’s response is useful context, but kidney function has changed. Check how the drug is eliminated now."]
      ]}/>
    </div>
    <ClearanceLab/>
  </>;
}
function Clinic(){
  const [size,setSize]=useState(null);
  const [day,setDay]=useState(0);
  const readings=["134/82","136/83","135/81","138/84","133/82","135/83","134/81"];
  const notes=["Rested before measuring.","Used the same arm.","Felt fine in the morning.","Felt lightheaded on standing.","Brought all the bottles to the visit.","Mentioned missing a dose earlier in the week.","Wants to review the new medicine."];
  return <>
    <div className="rx-split">
      <Scene clip="readings" poster="cuff" caption="The clinic pharmacist compares readings with the patient’s home log."/>
      <div><h2>Choose a cuff</h2><p>The patient’s upper arm measures 34 cm. Which of these example manufacturer ranges includes it?</p>
      <Switch label="Cuff range in centimeters" value={size} onChange={setSize} options={["22–32","32–42","42–52"]}/>
      <div className="rx-ruler" aria-hidden="true">{size!==null&&<span style={{left:(size*100/3)+"%"}}/>}<b>34</b></div>
      <p aria-live="polite" className="rx-insight">{size===null?"Compare the 34 cm mark with each cuff range.":["Too small. A tight undersized cuff can give a falsely high reading.","34 cm falls inside this range. Now check position and technique.","Too large. An oversized cuff can give a falsely low reading."][size]}</p>
      </div>
    </div>
    <section className="rx-block"><h2>What happened on Thursday?</h2>
      <p>Open a day in this fictional seven-day log. The first four readings come from the film. The rest of the week extends the case.</p>
      <Switch label="Day of home measurement" options={["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]} value={day} onChange={setDay}/>
      <div className="rx-log" aria-live="polite"><strong>{readings[day]} <small>mmHg</small></strong><p>{notes[day]}</p></div>
      <Decide title="Which question would help plan the next visit?" options={[
        ["“Did the highest reading prove the medicine failed?”","One value cannot establish treatment failure. Look at technique, repeated readings and the person’s experience."],
        ["“When did you feel lightheaded, and what had you taken?”","The timing and full list help the team assess the symptom and agree what to monitor next.",true],
        ["“Can we leave the missed dose out of the discussion?”","How the plan works in real life helps explain a pattern and identify barriers."]
      ]}/>
    </section>
  </>;
}
function Access(){
  const [route,setRoute]=useState(0);
  const routes=[
    ["Injection","A trained, authorized pharmacist may administer a long-acting antipsychotic. In a separate example, extended-release injectable naltrexone blocks opioid receptors and is used to treat opioid use disorder. These examples have different indications and safety checks."],
    ["Oral","A medicine taken by mouth, such as a tablet or oral liquid. A pharmacist may demonstrate how to measure a liquid with the correct device."],
    ["Topical","A medicine applied to a surface, such as a cream on the skin. The label must specify where it belongs."],
    ["Inhaled","A medicine breathed into the airways. Watching the patient use an inhaler can reveal a missed step in technique."]
  ];
  return <>
    <div className="rx-split"><Scene clip="review" poster="request" caption="The clinical note records a previous trial and side effects. The plan compares it with its criteria."/>
    <Decide title="What supports this exception?" options={[
      ["The alternative has a newer package.","Packaging does not document a previous treatment problem."],
      ["The alternative also comes as an injection.","Matching the route tells us nothing about the previous trial."],
      ["The record shows what was tried and why it was stopped.","The reviewer can match the history to the intolerance criterion. This fictional plan approves the alternative.",true]
    ]}/></div>
    <section className="rx-block"><h2>Who can give it?</h2>
      <p>Payment settles one question. Training, local authority, the order and the patient’s circumstances determine who can administer the medicine.</p>
      <Switch label="Route of administration" options={routes.map(r=>r[0])} value={route} onChange={setRoute}/>
      <div className="rx-route" aria-live="polite">
        <svg viewBox="0 0 120 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {route===0?<g transform="rotate(40 60 48)"><path d="M47 23H73V65H47ZM40 23H80M60 23V8M49 8H71M60 65V88M47 34H56M47 44H56M47 54H56"/><path d="M52 49H68V60H52Z" fill="currentColor" opacity=".4"/></g>:
          route===1?<g transform="rotate(-40 60 48)"><rect x="18" y="30" width="84" height="36" rx="18"/><path d="M60 30V66M33 39H48"/></g>:
          route===2?<><path d="M12 70Q30 63 50 70T108 70M12 83H108M35 59Q49 57 57 26Q95 60 67 60Z"/><path d="M39 58H77" opacity=".4"/></>:
          <><path d="M24 14H53V56H77V77H24ZM29 14V7H48V14M78 65L105 46M86 69H110M85 76L104 86"/></>}
        </svg><div><h3>{routes[route][0]}</h3><p>{routes[route][1]}</p></div>
      </div>
    </section>
  </>;
}
function Quality(){
  const [flag,setFlag]=useState(null);
  return <>
    <div className="rx-split"><Scene clip="antibody" poster="trial" caption="A Y-shaped antibody represents a candidate treatment in a separate research example."/>
      <Decide title="Which plan would help compare unwanted events?" options={[
        ["Agree on symptoms to ask about and when to follow up.","A consistent schedule and a way to report concerns between visits make the safety review more useful.",true],
        ["Record only events already proven to be caused by the antibody.","That could hide a new signal. Record observations before judging causation."],
        ["Use the vial inspection as the only safety check.","Package quality cannot tell the team how participants feel."]
      ]}/>
    </div>
    <section className="rx-block"><h2>Inspect the line</h2>
      <p>Watch the caps pass under the camera. Then select the vial with the uneven seal in the inspection row.</p>
      <div className="rx-split"><Scene clip="inspection" poster="cap" caption="One cap sits at a different angle from the others. The team needs to check whether the defect extends beyond that vial."/>
      <div>
        <div className="rx-vials">{[0,1,2,3].map(i=><button key={i} onClick={()=>setFlag(i)} aria-pressed={flag===i} aria-label={"Vial "+(i+1)+(i===2?", cap raised at one edge":", level cap")}>
          <svg viewBox="0 0 70 118" aria-hidden="true">
            <defs><linearGradient id={"glass"+i}><stop stopColor="#80381c"/><stop offset=".28" stopColor="#ec945a"/><stop offset=".57" stopColor="#9c4c17"/><stop offset="1" stopColor="#55220d"/></linearGradient></defs>
            <path d="M19 23H51V36Q51 39 59 47V104Q59 110 52 110H18Q11 110 11 104V47Q19 39 19 36Z" fill={"url(#glass"+i+")"}/>
            <rect x="11" y="57" width="48" height="38" fill="#efeae0"/>
            <path d="M17 66H53M17 73H43M17 80H36" stroke="#777" strokeWidth="2"/>
            <g transform={"rotate("+(i===2?-16:0)+" 35 25)"}><rect x="13" y="15" width="44" height="16" rx="3" fill="#bec6cc"/><rect x="11" y="10" width="48" height="11" rx="4" fill="#4ab7ae"/></g>
          </svg>{i+1}</button>)}</div>
        <p className="rx-insight" aria-live="polite">{flag===null?"Compare the angle of each cap with the label beneath it.":flag===2?"Vial 3 has a tilted cap. The team holds the batch, checks the line and reviews the lot records before deciding what can be released.":"That cap sits level. Look for a wider gap on one side of the vial neck."}</p>
      </div></div>
    </section>
  </>;
}
function Safety(){
  const [marked,choose]=useState([]);
  const [checked,check]=useState(false);
  const [stage,next]=useState(0);
  const reports=[["0481","Dizziness","Mon · 09:10","Patient · clinic A"],["0483","Dizziness","Mon · 09:10","Nurse · clinic A"],["0485","Dizziness","Fri · 14:00","Patient · clinic B"]];
  const steps=[
    ["Maya mentions a cold product at pickup. What comes first?","Compare ingredients and ask what she took.","Assume she hasn’t taken anything else.","Maya may have taken a nonprescription medicine. Find its ingredients, amount and timing."],
    ["Both labels say acetaminophen. What comes next?","Clarify the overlap with the prescriber.","Hand over both products without checking.","Clarify the order before dispensing. The products can contribute to the same total exposure."],
    ["The prescriber revises the order. What closes the loop?","Verify the new order and ask Maya to demonstrate the label check.","File the new order and skip the conversation.","The pharmacist still needs to verify the prescription and help Maya recognize duplicate ingredients."]
  ];
  return <>
    <div className="rx-split"><Scene clip="safety" poster="reports" caption="Three of the five safety reports mention dizziness. Each row is a report, and one event can generate more than one report."/>
    <div><h2>Find a possible duplicate</h2><p>Here are the three dizziness reports with fictional follow-up details added. Pick two that might describe the same event.</p>
    <div className="rx-reports">{reports.map(([id,symptom,time,who])=><button key={id} aria-pressed={marked.includes(id)} onClick={()=>{
      check(false);choose(marked.includes(id)?marked.filter(m=>m!==id):[...marked.slice(-1),id])
    }}><strong>{id}</strong><span>{symptom}<small>{who}</small></span><span>{time}</span></button>)}</div>
    <button className="rs-outline" disabled={marked.length!==2} onClick={()=>check(true)}>Compare reports</button>
    <div aria-live="polite">{checked&&<p className="rx-insight">{marked.includes("0485")?"The timing and clinic differ. Try matching the event details rather than the symptom alone.":"0481 and 0483 share a time and clinic. A nurse and a patient may have reported one episode. Compare case details to confirm, then review other medicines and possible causes."}</p>}</div>
    </div></div>
    <section className="rx-block"><h2>Finish the handoff</h2>
    <div className="rx-split">
      <img className="rx-wide" src={PATH+(stage===3?"/return.webp":"/labels.webp")} alt={stage===3?"The pharmacist returns with the checked prescription.":"The original prescription and cold product both contain acetaminophen."}/>
      <div aria-live="polite">{stage===3?<><h3>“I’ll check both labels.”</h3><p>Maya knows to ask before combining medicines. The pharmacist has also verified the revised order.</p><button className="rs-link" onClick={()=>next(0)}>Replay the handoff</button></>:<Handoff key={stage} step={steps[stage]} index={stage} proceed={()=>next(stage+1)}/>}</div>
    </div></section>
  </>;
}
function Handoff({step,index,proceed}){
  const [hint,setHint]=useState(false);
  return <section className="rx-choice"><h3>{step[0]}</h3>
    <div className="rx-options">{(index===1?[1,2]:[2,1]).map(n=><button key={n} onClick={()=>n===1?proceed():setHint(true)}>{step[n]}</button>)}</div>
    {hint&&<p className="rx-insight">{step[3]}</p>}
  </section>
}
const activities={pickup:Pickup,clearance:Clearance,clinic:Clinic,access:Access,quality:Quality,safety:Safety};
export default function Activity({id}){
  const Task=activities[id];
  return <div className="rx-lab"><Task/></div>;
}

"use client";
import {useState} from "react";
import Pulse from "./Pulse";
import {plate} from "./catalog.mjs";
import Link from "next/link";
import {termHref} from "./terms.mjs";
import {glossary} from "./course.mjs";

const rooms = [
  [141,271,"Right atrium","upper room on your left","Blood from your hand enters here through a large vein."],
  [178,395,"Right ventricle","lower room on your left","This pump sends blood to the lungs."],
  [327,268,"Left atrium","upper room on your right","This room receives blood from the lungs."],
  [311,408,"Left ventricle","lower room on your right","This pump sends blood to the body, including your hand."]
];

function Cutaway({pumping=false, children}){
  return <figure className="ht-cut">
    <div className="ht-sides"><span>Patient’s right</span><span>Patient’s left</span></div>
    <div className="ht-frame">
      <img {...plate(pumping?"pumping":"filling")} sizes="(max-width:720px) 94vw, 460px"
        alt="Front view of a heart cut open. Upper rooms receive blood. The two lower rooms pump it out."/>
      {children}
    </div>
  </figure>;
}

function Chambers(){
  const [found,setFound]=useState([]);
  const [error,setError]=useState("");
  const target=[0,2,1,3][found.length];
  const [selected,setSelected]=useState(null);
  function choose(i){
    if(found.includes(i)){setSelected(i);setError("");return;}
    if(i===target){setFound([...found,i]);setSelected(i);setError("");}
    else setError((i%2!==target%2 ? "Check the level. An atrium sits above a ventricle." : "Check the side. You’re facing this person, so their right is on your left.")+" Try again.");
  }
  return <>
    <Pulse/>
    <h2>Find the four rooms</h2>
    <p>You’re facing the person. Their right is on your left. Pick a number on the heart to uncover its name.</p>
    <section className="ht-grid ht-panel ht-find">
      <Cutaway>{rooms.map(([x,y,name,position],i)=>
        <button key={i} className="ht-pin" style={{left:x/4.8+"%",top:y/6+"%"}} aria-label={"Point "+(i+1)+", "+position+(found.includes(i)?", "+name:"")}
          aria-pressed={selected===i} data-known={found.includes(i)} onClick={()=>choose(i)}>{i+1}</button>)}</Cutaway>
      <div className="ht-info">
        <div role="status" aria-atomic="true">
          <small>{found.length} of 4 identified</small>
          <h3>{target==null?"All four chambers":"Find the "+rooms[target][2].toLowerCase()}</h3>
          <p>{error || (selected===null ? "Look for an upper room on the patient’s right." :
            <>Point {selected+1} is the {rooms[selected][2].toLowerCase()}. {rooms[selected][4]}</>)}</p>
        </div>
        <ol className="ht-labels">{rooms.map((r,i)=><li key={i} data-current={selected===i}><b>{i+1}</b>{found.includes(i)?r[2]:i%2?"Lower room":"Upper room"}</li>)}</ol>
        {found.length===4 && <button className="rs-link" onClick={()=>{setFound([]);setSelected(null);setError("");}}>Hide names and try again</button>}
      </div>
    </section>
  </>;
}

// Coordinates refer to the original frontal plate at 480 × 600. Each segment
// ends on a real landmark. Keep the overlying route illustrative and separate.
const right=[
  ["Upper vena cava",125,99,"","This large vein brings blood from your hand toward your heart."],
  ["Right atrium",141,271,"C143 151 138 211 141 271","The two large veins empty into the right atrium.","Left atrium","The left atrium receives blood from the lungs."],
  ["Tricuspid valve",146,339,"Q144 313 146 339","This valve opens to let blood enter the right ventricle.","Pulmonary valve","The pulmonary valve is at the exit from the ventricle. First get inside."],
  ["Right ventricle",178,397,"Q154 375 178 397","The drop is in the lower pump. As it squeezes, the tricuspid valve shuts behind the drop.","Left ventricle","The septum separates the pumps. Stay on the same side."],
  ["Pulmonary valve",218,255,"C211 429 212 307 218 255","The pulmonary valve opens as the pump pushes blood out.","Tricuspid valve","That is the door you came through. It closes as this pump squeezes."],
  ["Pulmonary arteries",401,151,"C219 136 307 131 401 151","The main vessel splits into two arteries. Our drop follows one of them to a lung.","Pulmonary veins","Those vessels bring blood back from the lungs."]
];
const left=[
  ["Pulmonary vein",407,253,"","This vein brings blood from a lung back to the heart."],
  ["Left atrium",327,268,"Q365 253 327 268","Blood from the lungs enters this upper chamber.","Right atrium","The right atrium receives blood from the body."],
  ["Mitral valve",321,321,"Q325 293 321 321","This valve opens between the two left chambers.","Aortic valve","The aortic valve is the way out of the lower room."],
  ["Left ventricle",311,410,"Q313 351 311 410","This pump builds enough pressure to send blood around the body.","Right ventricle","The wall between the pumps keeps the two paths apart."],
  ["Aortic valve",263,284,"C294 450 267 334 263 284","The mitral valve closes. Pressure in the ventricle opens the aortic valve.","Mitral valve","That valve must close to keep blood from moving back into the atrium."],
  ["Aorta",283,94,"C255 209 217 124 283 94","The aorta curves behind the vessel to the lungs. Its branches carry blood toward the body.","Pulmonary artery","A pulmonary artery leads to a lung from the right side."]
];

function Route({toBody}){
  const stops=toBody?left:right;
  const [index,setIndex]=useState(0);
  const [mistake,setMistake]=useState("");
  const next=stops[index+1], step=stops[index];
  const options=next ? [next[0],next[5]] : [];
  if((toBody?[0,3,4]:[1,2,4]).includes(index)) options.reverse();
  function advance(value){
    if(value!==next[0]){setMistake(next[6]+" Try again.");return;}
    setMistake("");setIndex(index+1);
  }
  const path=index ? "M"+stops[index-1][1]+" "+stops[index-1][2]+" "+step[3] : "";
  return <>
    <h2>{toBody?"From a lung to the aorta":"From your hand to the lungs"}</h2>
    <p>Follow the bright dot. Choose the next stop to move it forward.</p>
    <section className={"ht-grid ht-panel ht-route"+(toBody?" ht-warm":"")}>
      <Cutaway pumping={index>=4}>
        <svg className="ht-overlay" viewBox="0 0 480 600" aria-hidden="true">
          {stops.slice(1,index+1).map((row,i)=>{
            const path="M"+stops[i][1]+" "+stops[i][2]+" "+row[3];
            return <g key={i}>
              <path d={path} stroke="#151215" strokeWidth="10" fill="none" opacity=".7"/>
              <path className="ht-stroke" pathLength="1" d={path} stroke="currentColor" strokeLinecap="round" strokeWidth="5" fill="none"/>
            </g>;
          })}
          <g key={index} className={path?"ht-dot":undefined} transform={"translate("+step[1]+" "+step[2]+")"} style={path ? {"--drop-path":'path("'+path+'")'} : undefined}>
            <circle r="25" fill="currentColor" opacity=".26"/><circle r="13" fill="currentColor" stroke="#141012" strokeWidth="4"/><circle r="6" fill="white"/>
          </g>
        </svg>
      </Cutaway>
      <div className="ht-info">
        <div role="status" aria-atomic="true">
          <small>{index+1} of 6 · {toBody?"More oxygen":"Less oxygen"}</small>
          <h3>{step[0]}</h3><p>{step[4]}</p>
          {next?<strong>Where does the drop go next?</strong>:<strong>{toBody?"Next, the arteries of the arm and hand.":"Next, the tiny vessels around a lung’s air sacs."}</strong>}
          {mistake && <p className="ht-hint">{mistake}</p>}
        </div>
        <div className="ht-options">
          {next?options.map((value,i)=><button key={i} onClick={()=>advance(value)}>{value}</button>):
          <button key={0} onClick={()=>setIndex(0)}>Trace again</button>}
        </div>
        <small>The line traces a route through the cutaway. {toBody?"Coral":"Teal"} marks blood with {toBody?"more":"less"} oxygen. Blood is red in both cases.</small>
      </div>
    </section>
  </>;
}
function Wall(){
  const [choice,setChoice]=useState(null);
  const [phase,setPhase]=useState("compare");
  const compare=phase==="compare";
  return <>
    <h2>Compare the two pumps</h2>
    <p>Which ventricle needs more muscle to move blood at higher pressure?</p>
    <section className="ht-grid ht-panel ht-wall">
      <Cutaway pumping={phase==="pump"}>
        <svg className="ht-overlay" viewBox="0 0 480 600" aria-hidden="true">
          {compare ? <g fill="none" strokeWidth="4" strokeLinecap="round" stroke="currentColor">
            <path d="M107 403L139 386M101 393L113 413M133 376L145 396"/>
            <path stroke="#ffcca0" d="M348 393L411 406M350 380L346 406M413 393L409 419"/>
          </g> : <g fill="none" strokeWidth="4">
            {[[146,phase==="fill"?339:330],[320,phase==="fill"?321:312],[218,251],[263,282]].map(([x,y],i)=>{
              const open=(i<2)===(phase==="fill");
              return <g key={i} transform={"translate("+x+" "+y+")"} stroke={open?"#ffda92":"white"}>
                <circle r="24" strokeDasharray={open?undefined:"5 5"}/>
                {!open && <path d="M-12 0H12"/>}
              </g>;
            })}
          </g>}
        </svg>
      </Cutaway>
      <div className="ht-info">
        <small>Outer muscle walls · Front view</small>
        <div className="ht-options">{["Right ventricle","Left ventricle"].map((name,i)=>
          <button key={name} aria-pressed={choice===i} onClick={()=>{setChoice(i);setPhase("compare");}}>{name}</button>)}
        </div>
        <p role="status">{choice===null?"Compare the two marked spans. The patient’s left is on your right.":
          choice===1?"Yes. The left ventricle has the thicker wall. It must push against more resistance to send blood through the body.":
          "The right ventricle pumps to the nearby lungs at lower pressure. Compare its short span with the wall on the other side."}</p>
        <h3>See the valves at work</h3>
        <div className="ht-options">{[["compare","Walls"],["fill","Filling"],["pump","Pumping"]].map(([key,label])=>
          <button key={key} aria-pressed={key===phase} onClick={()=>setPhase(key)}>{label}</button>)}</div>
        <p role="status">{compare?"Valves act like one-way doors. Switch between two moments in a beat.":
          phase==="fill"?"Blood flows into the ventricles. The tricuspid and mitral valves open. The pulmonary and aortic valves close.":
          "As blood leaves the ventricles, the tricuspid and mitral valves stay shut. The pulmonary and aortic valves open."}</p>
        {!compare && <small>Solid ring means open. Dashed ring with a bar means closed.</small>}
      </div>
    </section>
  </>;
}

const routes=[
  ["Pulmonary artery","Right ventricle","Lung","Less oxygen","Artery"],
  ["Pulmonary vein","Lung","Left atrium","More oxygen","Vein"],
  ["Aorta","Left ventricle","Body","More oxygen","Artery"],
  ["Vena cava","Body","Right atrium","Less oxygen","Vein"]
];
function Direction(){
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState("");
  const [name,from,to,oxygen,kind]=routes[index];
  const done=answer===kind;
  return <>
    <h2>Which way is the blood moving?</h2>
    <section className="ht-panel ht-direction">
      <div className="ht-current">
        <small>From the {from.toLowerCase()}</small>
        <svg viewBox="0 0 340 98" aria-hidden="true">
          <defs><linearGradient id="ht-silver" x2="0" y2="1"><stop stopColor="#94abb1"/><stop offset=".16" stopColor="#374c54"/><stop offset=".75" stopColor="#16242b"/><stop offset="1" stopColor="#4d666e"/></linearGradient></defs>
          <rect x="5" y="15" width="330" height="68" rx="34" fill="url(#ht-silver)"/>
          <g key={index} className="ht-stream" fill="#f5ce90">
            {[18,80,142,204,266].map(x=><path key={x} d={"M"+x+" 38l18 11-18 11 5-11z"}/>)}
          </g>
        </svg>
        <small>To the {to.toLowerCase()} · {oxygen.toLowerCase()}</small>
      </div>
      <div className="ht-info">
        <small>Vessel {index+1} of 4</small>
        <h3>Artery or vein?</h3>
        <div className="ht-options">
          {["Artery","Vein"].map(v=><button key={v} onClick={()=>setAnswer(v)} aria-pressed={v===answer}>{v}</button>)}
          <button aria-disabled={!done} onClick={()=>{if(done){setAnswer("");setIndex((index+1)%4);}}}>{index===3?"Repeat":"Next vessel"}</button>
        </div>
        <p role="status">{!answer?"Look at the starting point. Is blood leaving the heart or returning?":done?
          name+". Yes. Blood is moving "+(kind==="Artery"?"away from the heart.":"back to the heart."):
          "Try again. The "+(kind==="Artery"?from.toLowerCase():to.toLowerCase())+" is part of the heart. Use the direction of travel."}</p>
      </div>
    </section>
  </>;
}

const loop=[
  ["Right atrium","Vena cava","The two large veins empty into the right atrium."],
  ["Right ventricle","Tricuspid valve","The tricuspid valve leads down to the right ventricle."],
  ["Lungs","Pulmonary valve and pulmonary arteries","The right pump sends blood to the lungs for oxygen."],
  ["Left atrium","Pulmonary veins","The veins from the lungs reach the left atrium."],
  ["Left ventricle","Mitral valve","Blood passes the mitral valve to reach the left ventricle."],
  ["Hand","Aortic valve, aorta and arm arteries","Blood from the left pump reaches the hand again."]
];
function Loop(){
  const [n,setN]=useState(0);
  const [miss,setMiss]=useState("");
  const finished=n===loop.length;
  function pick(i){
    if(i<n || finished)return;
    if(i!==n){
      setMiss(loop[i][0]+" comes later. "+["Look for the room that receives blood from the body.","Stay on the right and move down.","The drop needs to pick up oxygen.","Look for the room that receives blood from the lungs.","Stay on the left and move down.","Return to the starting point."][n]);return;
    }
    setN(n+1);setMiss("");
  }
  return <>
    <h2>Build the whole loop</h2>
    <p>Start in your hand. Choose the next stop each time. The vessels and valves will fill in as you go.</p>
    <section className="ht-grid ht-panel ht-build">
      <ol className="ht-track" aria-label="Your blood flow path">
        <li><strong>Hand</strong><small>Oxygen moves into the tissues.</small></li>
        {loop.map(([stop,via],i)=><li key={stop} data-at={i===n-1} data-complete={i<n}>
          {i<n?<><small>{via}</small><strong>{stop}</strong></>:<span>Stop {i+1}</span>}
        </li>)}
      </ol>
      <div className="ht-info">
        <div role="status" aria-atomic="true">
          <small>{n} of 6 stops</small>
          <h3>{finished?"Back at your hand":"From the "+(n?loop[n-1][0].toLowerCase():"hand")+", where next?"}</h3>
          <p>{miss || (finished?"The two routes join into one loop. Blood can now return to the right atrium again.":n?loop[n-1][2]:"The drop is in a vein on its way back to your heart.")}</p>
        </div>
        <div className="ht-options ht-stops">{[3,2,0,5,1,4].map(i=><button key={i} aria-disabled={i<n} onClick={()=>pick(i)}>
          {i<n?(i+1)+". ":""}{loop[i][0]}</button>)}</div>
        <button className="rs-link" onClick={()=>{setN(0);setMiss("");}}>Start over</button>
      </div>
    </section>
  </>;
}

export default function HeartLab({id}){
  return <div className="ht-lab">
    {id==="chambers" && <Chambers/>}
    {id==="lungs" && <Route toBody={false}/>}
    {id==="body" && <><Wall/><Route toBody/></>}
    {id==="loop" && <><Direction/><Loop/></>}
    <details className="rs-details ht-terms">
      <summary>Words in this lesson</summary>
      <dl>{glossary[id].map(([term,definition])=><div key={term}><dt><Link href={termHref(term)}>{term}</Link></dt><dd>{definition}</dd></div>)}</dl>
    </details>
  </div>;
}

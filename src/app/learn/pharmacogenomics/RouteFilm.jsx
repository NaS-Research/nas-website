"use client";
import {useEffect,useRef,useState} from "react";

const steps=["Swab","Lab","Report","Delivery"];
const captions=[
 "The swab picks up cheek cells. The cells contain DNA.",
 "The sample goes to the lab. The lab checks selected places in the DNA.",
 "The lab creates a report. Simone’s swab stays at the lab.",
 ["The team receives the report and may keep a copy in Simone’s medical record.",
 "Simone sees a report in her test account. Her clinic doesn’t automatically receive it."]];
function Timeline({children}){
 const [frame,setFrame]=useState(0),[playing,play]=useState(false),[reduced,reduce]=useState(true);
 const current=useRef(0);
 function seek(n){play(false);current.current=n;setFrame(n)}
 useEffect(()=>{
  const pref=window.matchMedia("(prefers-reduced-motion: reduce)");
  const update=()=>{reduce(pref.matches);play(false)};
  const hide=()=>{if(document.hidden)play(false)};
  update();
  pref.addEventListener("change",update);document.addEventListener("visibilitychange",hide);
  return ()=>{pref.removeEventListener("change",update);document.removeEventListener("visibilitychange",hide)};
 },[]);
 useEffect(()=>{
  if(!playing)return;
  let token,base,prev=-100;const start=current.current;
  function tick(now){
   base??=now;
   const value=Math.min(3,start+(now-base)/2200);
   if(now-prev>=30||value===3){prev=now;current.current=value;setFrame(value)}
   if(value<3)token=requestAnimationFrame(tick);else play(false);
  }
  token=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(token);
 },[playing]);
 const step=Math.min(3,Math.floor(frame+.18));
 return <div className="pg-timeline">
 {children(frame,step)}
 <div className="pg-controls">
 <button type="button" className="pg-transport" onClick={()=>{
  if(reduced){seek(step===3?0:step+1);return}
  if(frame===3)seek(0);play(!playing);
 }}>{playing?"Pause":frame===3?"Replay":reduced?"Next step":frame===0?"Play route":"Resume"}</button>
 <div className="pg-stops" role="group" aria-label="Follow a stage">{steps.map((s,i)=><button type="button" aria-pressed={i===step} key={s} onClick={()=>seek(i)}>{s}</button>)}</div>
 </div></div>
}
const blend=t=>{const f=Math.min(1,Math.max(0,t));return f*f*(3-2*f)};
function gradient(id,list,y=0){return <linearGradient id={id} x2={y?0:1} y2={y}>{list.split(" ").map((c,i,a)=><stop key={i} offset={i/(a.length-1)} stopColor={"#"+c}/>)}</linearGradient>}
function Swab(){return <g>
 <rect x="-10" y="-42" width="20" height="89" rx="10" fill="url(#glass)" stroke="#acd1cf"/>
 <path d="M0 -35V27" stroke="#fbf9e8" strokeWidth="3"/>
 <rect x="-5.5" y="14" width="11" height="25" rx="5.5" fill="url(#tip)"/>
 <rect x="-13" y="-50" width="26" height="19" rx="3" fill="url(#cap)"/>
 {Array.from({length:10},(_,i)=><path key={i} d={"M"+(i*2.35-10.6)+" -48v14"} stroke="#fff" strokeOpacity=".22" strokeWidth=".9"/>)}
 <path stroke="#fff" opacity=".9" d="M-7 -29V35"/>
 </g>}
function Folio(){return <g>
 <rect x="-35" y="-44" width="70" height="90" rx="4" fill="#021d1e" stroke="#63706a"/>
 <rect x="-32" y="-40" width="64" height="77" fill="url(#page)"/>
 <path d="M-25 -31h36M-25 -25h48M-25 -19h22" stroke="#165359" strokeWidth="2.6"/>
 <path d="M-35 -4L35 -24V44H-35Z" fill="url(#cover)" stroke="#62978a" strokeWidth=".9"/>
 <g transform="translate(1 13) rotate(-46)" stroke="url(#brass)" strokeWidth="2.7" fill="none">
 <path d="M-26 0Q-13 -17 0 0T26 0M-26 0Q-13 17 0 0T26 0"/>
 <path d="M-19 -6l.1 12M-12 -8l.1 16M-6 -5l.1 10M6 -5l.1 10M12 -8l.1 16M19 -6l.1 12" strokeWidth="1.5"/>
 </g></g>}
function Stage({t,consumer}){
 const delivery=blend((t-2.1)/.88),sample=blend((t-.1)/.85),copy=blend((t-1.52)/.44);
 return <svg className="pg-stage" viewBox="0 0 600 228" aria-hidden="true">
 <defs>
 {gradient("glass","194044 6ea39f 32636b 10292e 92d3cb")}
 {gradient("tip","9faaa2 fffff2 fefbf6 bfc4b7")}
 {gradient("cap","124a49 51bfb1 1a7875 153c42 317f78")}
 {gradient("case","c3cec9 f9f4e3 eae6da 7c9997",1)}
 {gradient("page","fff5d6 e3c292",1)}
 {gradient("cover","0d2225 134e50 031820",1)}
 {gradient("brass","bd8043 fde5a7 efb452 ffeabe")}
 {gradient("screen","1f4650 07191e",1)}
 <radialGradient id="floor"><stop stopColor="#227978" stopOpacity=".6"/><stop offset="1" stopColor="#133e44" stopOpacity="0"/></radialGradient>
 </defs>
 {[88,300,512].map((n,i)=><g key={n}><ellipse cx={n} cy="174" rx="109" ry="32" fill="url(#floor)" opacity={.35+.6*(i===0?1-sample:i===1?sample-delivery:delivery)}/><ellipse cx={n} cy="171" rx="56" ry="5" opacity=".5" fill="#020707"/></g>)}
 <path d="M104 119H450" stroke="#578986" strokeWidth="1.8" strokeDasharray="3 6"/>
 <path d="M110 119H247" stroke="#82e5d3" strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-sample}/>
 <path d="M345 119H488" stroke="#fad392" strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-delivery}/>
 <g transform="translate(88 143)">
 <ellipse rx="33" ry="11" cy="18" fill="#0c181b"/><path d="M-33 -2v20q33 18 66 0V-2Z" fill="url(#cap)"/>
 <ellipse rx="33" ry="9" cy="-2" fill="#548d8a"/><ellipse rx="16" ry="5" cy="-2" fill="#0b282c"/>
 </g>
 <g transform="translate(300 111)">
 <rect x="-55" y="-45" width="119" height="101" rx="11" fill="#78918e"/>
 <rect x="-63" y="-54" width="122" height="111" rx="11" fill="url(#case)"/>
 <rect x="-56" y="-46" width="108" height="69" rx="7" fill="#0a242a"/>
 <g transform="translate(-1 -12)">
 {Array.from({length:24},(_,i)=>{let y=Math.sin(i*.36)*19;return <line key={i} x1={i*3.8-44} x2={i*3.8-44} y1={y} y2={-y} stroke={i%4===0?"#ffd798":"#6fe2d6"} strokeWidth="2" opacity={sample*.8+.2}/>})}
 {[-1,1].map(k=><path key={k} fill="none" stroke={k===1?"#9febe3":"#dcba83"} strokeWidth="2" d={Array.from({length:24},(_,i)=>(i?"L":"M")+(i*3.8-44)+" "+(k*Math.sin(i*.36)*19)).join("")}/>)}
 {t>1&&t<1.8&&<rect x={-48+96*blend((t-1)/.8)} y="-30" width="3" height="60" fill="#fff"/>}
 </g>
 <rect x="-45" y="35" width="57" height="7" rx="3.5" fill="#28484c"/>
 <circle cx="40" cy="38" r="6" fill="#18363c"/><circle cx="40" cy="38" r="3.5" fill={sample===1?"#62ffd4":"#59757b"}/>
 </g>
 <g transform="translate(512 107)">
 {consumer?<><rect x="-36" y="-65" width="72" height="130" rx="13" fill="#060e10" stroke="url(#case)" strokeWidth="3"/>
 <rect x="-32" y="-60" width="64" height="119" rx="10" fill="url(#screen)"/><rect x="-11" y="-56" width="22" height="5" rx="3"/><path d="M-11 53H11" stroke="#829792" strokeWidth="2"/></>:
 <><path d="M-11 30l-5 25-20 5h72l-20-5-5-25" fill="url(#case)"/><rect x="-70" y="-55" width="140" height="99" rx="8" fill="url(#case)"/><rect x="-68" y="-53" width="136" height="86" rx="6" fill="#020a0c"/><rect x="-63" y="-48" width="126" height="77" rx="3" fill="url(#screen)"/></>}
 <path d="M-20 -8H20m-40 8H6" opacity={1-delivery} stroke="#709994" strokeWidth="2.5"/>
 </g>
 <g transform={"translate("+(88+153*sample)+" "+(98-43*Math.sin(sample*Math.PI)+39*sample)+") scale("+(1-.39*sample)+")"}><Swab/></g>
 <g opacity={copy} transform={"translate("+(347+165*delivery)+" "+(121-59*Math.sin(delivery*Math.PI)-(consumer?12:23)*delivery)+") scale("+(copy*(.92-(consumer?.22:.19)*delivery))+")"}><Folio/></g>
 </svg>
}
export function RouteFilm({consumer}){
 return <Timeline key={String(consumer)}>{(t,i)=><div className="pg-shot">
  <Stage t={t} consumer={consumer}/>
  <ol><li>{consumer?"Home kit":"Clinic"}</li><li>Lab</li><li>{consumer?"Test account":"Care team"}</li></ol>
  <p aria-live="polite" aria-atomic="true"><strong>{steps[i]} · </strong>{i===3?captions[3][+consumer]:captions[i]}</p>
 </div>}</Timeline>
}

"use client";
import {useState} from "react";
export function Enzyme({slow}) {
 return <div className="pg-art pg-enzyme">
 <svg viewBox="0 0 600 220" role="img" aria-label={slow?"Same starting amount. With reduced activation fewer gold particles appear on the right.":"Starting medicine on the left. CYP2C19 helps the body make active medicine, in gold on the right."}>
  <defs>
   {["#59c5bd","#ffbd58"].map((c,i)=><radialGradient key={c} id={"pg-bead"+i} cx=".34" cy=".24" r=".76"><stop stopColor="#fffae8"/><stop offset=".37" stopColor={c}/><stop offset=".8" stopColor={i?"#aa6223":"#165256"}/><stop offset="1" stopColor={i?"#643b15":"#10363a"}/></radialGradient>)}
   <linearGradient id="pg-fold" x1="0" x2="0.7" y2="1"><stop stopColor="#e0fff6"/><stop offset=".28" stopColor="#6ecbc1"/><stop offset=".55" stopColor="#297b7e"/><stop offset=".79" stopColor="#15383f"/><stop offset="1" stopColor="#75b6b2"/></linearGradient>
   <radialGradient id="pg-halo"><stop stopColor="#e6ac51" stopOpacity=".22"/><stop offset="1" stopColor="#e6ac51" stopOpacity="0"/></radialGradient>
  </defs>
  <path d="M140 103H460" stroke="#7ca59e" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round"/>
  <path d="m197 95 9 8-9 8m191-16 9 8-9 8" fill="none" stroke="#c6dad2" strokeWidth="2.4"/>
  {[[80,75],[111,95],[65,111],[96,131],[45,80],[51,141]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="15" fill="url(#pg-bead0)"/>)}
  <g fill="none" stroke="url(#pg-fold)" strokeLinecap="round" strokeWidth="19">
   {["M287 142C185 104 259 12 318 58S393 171 307 170","M238 104C197 130 269 206 313 124S330 50 349 68Q375 85 351 131","M272 51C294 13 380 51 326 93S259 143 249 123","M261 152C281 208 353 151 295 105S291 31 304 64","M346 148C393 150 374 46 309 83Q243 117 264 64"].map(d=><g key={d}><path d={d} stroke="#0d2026" strokeWidth="23"/><path d={d}/><path d={d} stroke="#ecfffa" strokeOpacity=".34" transform="translate(-2 -4)" strokeWidth="2"/></g>)}
  </g>
  <circle cx="303" cy="106" r="13" fill="url(#pg-bead0)"/>
  <circle className="pg-dot" cx="524" cy="106" r="105" fill="url(#pg-halo)" opacity={slow ? .23 : 1}/>
  {[[505,87],[545,89],[502,128],[542,130]].map(([x,y],i)=><circle key={i} className="pg-dot" cx={x} cy={y} r="17" fill="url(#pg-bead1)" opacity={slow&&i?0:1}/>)}
 </svg>
 <div className="pg-legend"><span>Medicine</span><span>CYP2C19</span><span>Active form</span></div>
 <p className="pg-caption">The dots illustrate the difference. They don’t show measured amounts.</p></div>
}
const qs=[
 ["Swab","Will you keep my swab after the test?","The swab holds cheek cells. Destroying it leaves open the question of stored DNA data."],
 ["DNA data","Can anyone use my data for another purpose?","Ask which uses are optional and how you can say yes or no to each one."],
 ["Report","Who gets a copy of my report?","A copy may still exist in a medical record after an online account closes. Ask each place what it keeps."]];
export function Consent(){
 const [at,go]=useState(0);
 return <div className="pg-ask"><h3>What would you ask before agreeing?</h3>
 <div className="pg-objects" role="group" aria-label="Choose what Simone asks about">
 {qs.map(([label],i)=><button type="button" key={label} aria-label={label+" questions"} aria-pressed={at===i} onClick={()=>go(i)}>
 <svg aria-hidden="true" viewBox="0 0 92 68" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
 {i===0?<g transform="rotate(42 46 34)"><path d="M46 31V62" strokeWidth="4"/><rect x="40" y="6" width="12" height="28" rx="6" fill="currentColor"/><path d="M44 11V22" stroke="#222" opacity=".4"/></g>:i===1?<g>{Array.from({length:17},(_,j)=><path d={'M'+(14+j*4)+' '+(34+Math.sin((j-4)*Math.PI/8)*14)+'V'+(34-Math.sin((j-4)*Math.PI/8)*14)} key={j} opacity=".55"/>)}<path d="M14 20C30 20 30 48 46 48S62 20 78 20M14 48C30 48 30 20 46 20S62 48 78 48"/></g>:<g><rect x="27" y="10" width="38" height="48" rx="4"/><path d="M35 22h16M35 32h22M35 40h22M35 48h12"/></g>}
 </svg>{label}</button>)}</div>
 <div aria-live="polite" className="pg-answer"><strong>“{qs[at][1]}”</strong><p>{qs[at][2]}</p></div></div>
}
const intents=["Share for care","Decide who gets hired","Set a premium","Decide on coverage"];
export function UseCase({actor,at}){
 return <div aria-hidden="true" className="pg-use"><img src="/learn/pharmacogenomics/report-480.webp" height="68" width="68" alt=""/><div><span>{actor}</span><b>{intents[at]}</b></div></div>
}

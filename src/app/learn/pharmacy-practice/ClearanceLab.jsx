"use client";
import {useEffect, useId, useMemo, useRef, useState} from "react";
import {doseTimes, remaining, trajectory, USUAL, SLOW, UNTIL} from "./clearance.mjs";
import {makeStream} from "./bloodstream.mjs";

const lanes=[
  {label:"Usual clearance",half:USUAL,color:"#76e8db"},
  {label:"Slower clearance",half:SLOW,color:"#ffca71"}
];
const beforeFourth=interval=>interval*3-.01;

function Stream({lane,time,amount}){
  const canvas=useRef(null);
  const draw=useRef(null);
  const current=useRef(null);
  useEffect(()=>{
    const node=canvas.current;
    draw.current=makeStream(node,lane.color);
    const observer=new ResizeObserver(([entry])=>{
      const scale=Math.min(3,window.devicePixelRatio||1);
      node.width=Math.max(1,Math.round(entry.contentRect.width*scale));
      node.height=Math.max(1,Math.round(entry.contentRect.height*scale));
      if(current.current)draw.current(...current.current);
    });
    observer.observe(node);
    return ()=>observer.disconnect();
  },[lane]);
  useEffect(()=>{
    current.current=[time,amount];
    draw.current(time,amount);
  },[time,amount]);
  return <div className="rx-stream" style={{"--ink":lane.color}}>
    <span>{lane.label}</span>
    <strong>{amount.toFixed(2)} <small>units</small></strong>
    <canvas ref={canvas} aria-hidden="true"/>
  </div>;
}

function Traces({times,time,values,seek}){
  const graph=useRef(null);
  const [width,setWidth]=useState(700);
  const clip=useId().replaceAll(":","");
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setWidth(Math.max(220,Math.round(entry.contentRect.width))));
    observer.observe(graph.current);
    return ()=>observer.disconnect();
  },[]);
  const x=t=>8+(width-16)*t/UNTIL;
  const y=v=>137-52*v;
  const segments=useMemo(()=>lanes.map(({half})=>trajectory(times,half).map(([t,v],i)=>
    (i?"L":"M")+(8+(width-16)*t/UNTIL).toFixed(2)+","+y(v).toFixed(2))),[width,times]);
  const traces=useMemo(()=>segments.map(parts=>parts.join("")),[segments]);
  const end=1+Math.floor(time*2)+times.filter(t=>t<=time).length;
  const past=segments.map((parts,i)=>parts.slice(0,end).join("")+"L"+x(time)+","+y(values[i]));
  return <div className="rx-graph" ref={graph}>
    <svg viewBox={"0 0 "+width+" 166"} aria-hidden="true">
      <defs>
        <linearGradient id={clip+"fill"} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={lanes[1].color} stopOpacity=".22"/><stop offset="1" stopColor={lanes[1].color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      {[0,1,2].map(v=><line key={v} x1="8" x2={width-8} y1={y(v)} y2={y(v)} stroke="#39393a"/>)}
      {times.map((t,i)=><g key={i}>
        <line x1={x(t)} x2={x(t)} y1="26" y2="137" stroke="#484747" strokeDasharray="2 4"/>
        <text x={x(t)} y="15" textAnchor="start" fill={time>=t?"#f5f3ed":"#a5a5a5"} fontSize={width<300?10.5:width<360?11.5:13}>Dose {i+1}</text>
      </g>)}
      {traces.map((d,i)=><path key={i} d={d} fill="none" stroke={lanes[i].color} strokeOpacity=".36" strokeWidth="1.5" strokeDasharray="3 3"/>)}
      <g>
        <path d={past[1]+"L"+x(time)+",137Z"} fill={"url(#"+clip+"fill)"}/>
        {[1,0].map(i=><path key={i} d={past[i]} fill="none" stroke={lanes[i].color} strokeWidth="2.5" strokeLinejoin="round"/>)}
      </g>
      <path d={"M"+x(time)+" 24V153"} stroke="#fff" strokeOpacity=".72"/>
      {[1,0].map(i=><circle key={i} cx={x(time)} cy={y(values[i])} r={i===1?5:4} fill={lanes[i].color} stroke="#111" strokeWidth="1.5"/>)}
      <path d={"M8 154H"+(width-8)} stroke="#464646" strokeWidth="3" strokeLinecap="round"/>
      <path d={"M8 154H"+x(time)} stroke="#ededeb" strokeWidth="3" strokeLinecap="round"/>
      <circle cx={x(time)} cy="154" r="8" fill="#fff"/>
    </svg>
    <input type="range" min="0" max={UNTIL} step=".01" value={time}
      aria-label="Time in simulation"
      aria-valuetext={times.filter(t=>t<=time).length+" doses given. Usual clearance "+values[0].toFixed(2)+" units, slower clearance "+values[1].toFixed(2)+" units."}
      onPointerDown={()=>seek(time)}
      onKeyDown={e=>{
        if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
          e.preventDefault();seek(Math.min(UNTIL,Math.max(0,time+(e.key==="ArrowRight"?1:-1))));
        }
      }}
      onChange={e=>seek(Number(e.target.value))}/>
  </div>;
}

export default function ClearanceLab(){
  const [interval,choose]=useState(18);
  const [time,setTime]=useState(beforeFourth(18));
  const [playing,play]=useState(false);
  const [visible,show]=useState(false);
  const surface=useRef(null);
  const clock=useRef(0);
  const times=useMemo(()=>doseTimes(interval),[interval]);
  const values=lanes.map(lane=>remaining(times,lane.half,time));
  const left=lanes.map(lane=>remaining(times,lane.half,interval*3,true).toFixed(2));
  function seek(t){
    play(false);
    setTime(t);
  }
  function replay(){
    clock.current=0;
    setTime(0);
    play(true);
  }
  useEffect(()=>{
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let inView=false;
    function sync(){
      const active=inView&&!document.hidden;
      show(active);
      if(reduce.matches) play(false);
    }
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;sync();
    },{rootMargin:"-10% 0px -12% 0px"});
    observer.observe(surface.current);
    reduce.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      observer.disconnect();
      reduce.removeEventListener("change",sync);
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  useEffect(()=>{
    if(!visible||!playing)return;
    let frame,last;
    function advance(now){
      if(last===undefined)last=now;
      if(now-last>=1000/32){
        clock.current+=Math.min(now-last,100)/125;
        last=now;
        // Hold just before the fourth jump so learners can compare the two remainders.
        const edge=interval*3;
        const t=clock.current;
        const current=t<edge?t:t<edge+12?beforeFourth(interval):Math.min(UNTIL,t-12);
        setTime(current);
        if(current===UNTIL){play(false);return}
      }
      frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
    return ()=>cancelAnimationFrame(frame);
  },[playing,visible,interval]);
  return <section className="rx-block">
    <h2>Four equal doses</h2>
    <p className="rx-small">This simulation uses an imaginary medicine and illustrative units. It does not model Maya’s medicine or calculate doses for patients.</p>
    <p>Each dose adds one unit to both bloodstream views. The glowing dots represent medicine. Compare what remains just before dose four, or choose Replay to follow all four doses.</p>
    <div className="rx-comparison">
      <div className="rx-tools">
        <div role="group" aria-label="Time between doses">
          {[18,30].map(n=><button key={n} type="button" aria-pressed={n===interval}
            onClick={()=>{choose(n);seek(beforeFourth(n))}}>{n===18?"Original":"Longer"} interval</button>)}
        </div>
        <button type="button" className="rx-replay" onClick={replay}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round"><path d="M4 10a8.5 8.5 0 1 1 1.4 7M4 4v6h6"/></svg>Replay
        </button>
      </div>
      <div className="rx-streams" ref={surface}>
        {lanes.map((lane,i)=><Stream key={lane.label} lane={lane} time={time} amount={values[i]}/>)}
      </div>
      <Traces times={times} time={time} values={values} seek={seek}/>
      <div className="rx-hints"><span>Drag to explore time</span><button type="button" onClick={()=>seek(beforeFourth(interval))}>Just before dose 4</button></div>
    </div>
    <p className="rx-summary" aria-live="polite" aria-atomic="true">With the {interval===18?"original":"longer"} interval, just before dose four, <strong>{left[0]} units</strong> remain with usual clearance and <strong>{left[1]} units</strong> with slower clearance. {interval===18?"Try the longer interval. What changes if the dose stays the same?":"More time between doses lets more medicine leave, even when clearance is slow."}</p>
    <p className="rx-small">This model assumes instant entry and a constant fraction removed per unit of time. The timeline has no clinical time scale.</p>
  </section>;
}

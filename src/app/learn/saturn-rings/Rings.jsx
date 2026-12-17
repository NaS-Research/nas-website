"use client";
import {useState,useRef,useEffect} from "react";
import Stage from "./Stage";

export function SaturnCover(){return <Stage mode="hero"/>}

function useTrip(start){
  const [value,change]=useState(start), [playing,setPlaying]=useState(false);
  const frame=useRef(null);
  function stop(){cancelAnimationFrame(frame.current);setPlaying(false)}
  function jump(n){stop();change(n)}
  function trip(from,to,ms){
    stop();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){change(to);return}
    let begin;
    setPlaying(true);
    function tick(now){
      begin??=now;
      const t=Math.min(1,(now-begin)/ms);
      change(Math.round((from+(to-from)*(.5-.5*Math.cos(Math.PI*t)))*10)/10);
      if(t<1)frame.current=requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame.current=requestAnimationFrame(tick);
  }
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  return {value,playing,stop,jump,trip};
}

export default function Rings(){
  const fly=useTrip(0), tilt=useTrip(34), orbit=useTrip(0);
  const z=fly.value,a=tilt.value;
  return <>
    <section className="rs-feature sat-lab">
      <h2>Fly into a bright band</h2>
      <p>Travel toward the B ring, the broad bright band between the inner C ring and outer A ring. Pause anywhere to inspect the view.</p>
      <div className="sat-scene">
        <Stage mode="flight" zoom={z}/>
        <div className="sat-panel">
          <div className="sat-row"><span>{z<20?"Saturn and its rings":z<44?"B ring":z<75?"Resolving the particles":"Among the ice"}</span>
          <button onClick={()=>fly.playing?fly.stop():fly.trip(z>=100?0:z,100,Math.max(1600,14000*(z>=100?1:1-z/100)))}>{fly.playing?"Pause":z>=100?"Replay flight":z?"Continue flight":"Start flight"}</button></div>
          <input aria-label="Flight progress" type="range" step=".1" value={z} onChange={e=>fly.jump(+e.target.value)}/>
          <div className="sat-stops">{[[0,"Planet"],[32,"Bright band"],[68,"Fragments"],[100,"Close-up"]].map(([v,t])=><button key={v} aria-pressed={z===v} onClick={()=>fly.trip(z,v,600+Math.abs(z-v)*24)}>{t}</button>)}</div>
        </div>
      </div>
      <p>Billions of separate pieces orbit Saturn. Most are water ice, with some dust and rock mixed in. Some are finer than sand. Others can be as big as a house.</p>
      <p>From far away the gaps blur together. Where particles are more spread out, less sunlight may reflect back to you. Even a dark band can contain ice.</p>
      <small>The flight compresses distance. The close-up is a simulation with enlarged fragments.</small>
    </section>
    <section className="rs-feature sat-lab">
      <h2>Make the rings disappear</h2>
      <p>Imagine holding a sheet of paper at eye level. Move from above Saturn’s rings to below them and watch the opening narrow.</p>
      <div className="sat-scene">
        <Stage mode="angle" angle={a} turn={orbit.value}/>
        <div className="sat-panel">
          <div className="sat-row"><output>{a===0?"0° · Edge-on":Math.abs(a).toFixed(1)+"° "+(a>0?"above":"below")}</output>
          <button onClick={()=>tilt.playing?tilt.stop():tilt.trip(a<=-34?34:a,-34,8500)}>{tilt.playing?"Pause":"Cross the plane"}</button></div>
          <input aria-label="Viewing angle in degrees" type="range" min="-45" max="45" step=".1" value={a} onChange={e=>tilt.jump(+e.target.value)}/>
          <div className="sat-stops">{[[-34,"Below"],[0,"Edge-on"],[34,"Above"]].map(([v,t])=><button key={v} aria-pressed={a===v} onClick={()=>tilt.trip(a,v,1250)}>{t}</button>)}</div>
          <p role="status">{Math.abs(a)<=1?"The ice is still there. You’re looking along the thin edge.":a<0?"Now you can see the underside of the ring plane.":"The wide face of the rings is visible from here."}</p>
          <div className="sat-row"><span>Inner orbit · {Math.round(orbit.value)}%</span>
          <button onClick={()=>{if(orbit.playing){orbit.stop();return}if(Math.abs(a)<=1)tilt.trip(a,34,800);orbit.trip(orbit.value>=100?0:orbit.value,100,9000)}}>{orbit.playing?"Pause":"Track orbits"}</button></div>
          <input type="range" step=".1" aria-label="Inner orbit progress" value={orbit.value} onChange={e=>orbit.jump(+e.target.value)}/>
          <p>The <strong style={{color:"#ffbf50"}}>inner gold marker</strong> completes a lap while the <strong style={{color:"#80dce7"}}>outer blue marker</strong> travels about two thirds of the way. Each piece follows its own orbit under Saturn’s gravity.</p>
        </div>
      </div>
      <p>In many places the main rings are only about ten meters thick, roughly the height of a three-story building. Like paper, they have a broad face and a very thin edge. The difference is that the pieces move independently.</p>
      <small>Time is accelerated. Markers are enlarged and hidden near edge-on so you can see the thin profile.</small>
    </section>
  </>;
}

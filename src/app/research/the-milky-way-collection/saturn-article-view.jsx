"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {useArticleModel} from "./galaxy-views";

const maxYaw=12,maxPitch=7,idleDelay=1050,returnDuration=1050;
const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value));
const ease=t=>t*t*t*(t*(t*6-15)+10);
const orbitPeriod=11200;
const profiles={
 saturn:{rate:.00735,rock:4.2,pitch:1.6},
 uranus:{rate:-.0048,rock:6,pitch:2.7,period:21800,carryOrbit:true},
 jupiter:{rate:.0080,rock:5.5,pitch:2.5,period:18600,carryOrbit:true},
 charon:{rate:.0034,rock:0,pitch:0},comet:{rate:.0042,rock:0,pitch:0},
};
const orbitPhase=(m,p)=>m.rock*2*Math.PI/(p.period??orbitPeriod);
const baseYaw=(m,p)=>m.phase==="spin"||p.carryOrbit ? p.rock*Math.sin(orbitPhase(m,p)) : 0;
const basePitch=(m,p)=>m.phase==="spin"||p.carryOrbit ? p.pitch*(1-Math.cos(orbitPhase(m,p))) : 0;

export default function SaturnArticleView({study,sizes,subject="saturn"}){
 const panel=useRef(null),canvas=useRef(null),pool=useArticleModel();
 const profile=profiles[subject];
 const motion=useRef({yaw:0,pitch:0,spin:0,rock:0,pointer:null,phase:"spin",idleAt:0,returnElapsed:0,speedRamp:null,request:null});
 const [state,setState]=useState("waiting");
 useEffect(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const m=motion.current;
  let mounted=true,visible=false,requested=false,renderer=null,ready=false,raf=0,last=0,lastDraw=0,dirty=true,wasReduced=reduced.matches;
  function schedule(){
   if(!mounted||raf||!renderer||!visible||document.hidden)return;
   if((reduced.matches||m.pointer)&&!dirty)return;
   raf=requestAnimationFrame(tick);
  }
  m.request=()=>{dirty=true;schedule()};
  function tick(now){
   raf=0;
   if(!renderer||!visible||document.hidden)return;
   if(wasReduced!==reduced.matches)preference();
   const elapsed=last?Math.min(55,now-last):0;last=now;
   if(!reduced.matches&&!m.pointer){
    if(m.phase==="held"&&now>=m.idleAt){
     m.phase="return";m.startYaw=m.yaw;m.startPitch=m.pitch;m.returnElapsed=0;dirty=true;
    }
    if(m.phase==="return"){
     m.returnElapsed+=elapsed;
     const fraction=Math.min(1,m.returnElapsed/returnDuration), keep=1-ease(fraction);
     m.yaw=m.startYaw*keep;m.pitch=m.startPitch*keep;dirty=true;
     if(fraction===1){
      m.yaw=0;m.pitch=0;m.phase="spin";lastDraw=0;
      if(profile.carryOrbit)m.speedRamp=0;else m.rock=0;
     }
    }else if(m.phase==="spin"){
     let advance=elapsed;
     if(m.speedRamp!==null){
      m.speedRamp=Math.min(1,m.speedRamp+elapsed/490);advance*=ease(m.speedRamp);
      if(m.speedRamp===1)m.speedRamp=null;
     }
     m.spin=(m.spin+advance*profile.rate)%360;
     if(profile.rock)m.rock=(m.rock+advance)%(profile.period??orbitPeriod);
     dirty=true;
    }
   }
   if(dirty&&(now-lastDraw>=32||m.pointer||reduced.matches)){
    try{
     const c=canvas.current;
     const orbitYaw=baseYaw(m,profile),orbitPitch=basePitch(m,profile);
     const yaw=m.yaw+orbitYaw,pitch=m.pitch+orbitPitch;
     if(renderer.paint(c,subject,yaw,pitch,m.spin)){
      c.dataset.spin=m.spin.toFixed(2);c.dataset.yaw=yaw.toFixed(2);c.dataset.pitch=pitch.toFixed(2);c.dataset.phase=m.phase;
      if(profile.carryOrbit){c.dataset.orbit=m.rock.toFixed(2);c.dataset.orbitYaw=orbitYaw.toFixed(2);c.dataset.orbitPitch=orbitPitch.toFixed(2);}
      if(!ready){ready=true;setState("ready")}
     }
     dirty=false;lastDraw=now;
    }catch{renderer=null;setState("fallback")}
   }
   schedule();
  }
  function sync(){
   if(!visible||document.hidden){
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;
   }else{dirty=true;schedule()}
  }
  const prepare=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||requested)return;
   requested=true;setState("loading");
   pool.load(subject).then(view=>{
    if(!mounted)return;
    renderer=view;sync();
   }).catch(()=>{if(mounted)setState("fallback")});
  },{rootMargin:"115px 0px"});
  prepare.observe(panel.current);
  const view=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.08;sync();
  },{threshold:[0,.08,.25]});
  view.observe(panel.current);
  const sizing=new ResizeObserver(()=>m.request?.());sizing.observe(panel.current);
  function preference(){
   wasReduced=reduced.matches;last=0;
   // Freeze where it is, unless the reader explicitly requests a change.
   if(!wasReduced)m.idleAt=performance.now()+idleDelay;
   m.request?.();
  }
  reduced.addEventListener("change",preference);
  document.addEventListener("visibilitychange",sync);
  return ()=>{
   mounted=false;if(raf)cancelAnimationFrame(raf);
   prepare.disconnect();view.disconnect();sizing.disconnect();
   reduced.removeEventListener("change",preference);document.removeEventListener("visibilitychange",sync);
   m.request=null;
  };
 },[pool,subject,profile]);
 function change(yaw,pitch){
  const m=motion.current;
  const relativeYaw=profile.carryOrbit?baseYaw(m,profile):0,relativePitch=profile.carryOrbit?basePitch(m,profile):0;
  m.yaw=clamp(yaw+relativeYaw,maxYaw)-relativeYaw;
  m.pitch=clamp(pitch+relativePitch,maxPitch)-relativePitch;
  m.phase="held";m.idleAt=performance.now()+idleDelay;m.request?.();
 }
 function begin(event){
  if(state!=="ready"||event.button!==0)return;
  const m=motion.current;
  const yaw=profile.carryOrbit?m.yaw:m.yaw+baseYaw(m,profile),pitch=profile.carryOrbit?m.pitch:m.pitch+basePitch(m,profile);
  m.pointer={id:event.pointerId,x:event.clientX,y:event.clientY,yaw,pitch,locked:false,touch:event.pointerType==="touch"};
  change(yaw,pitch);
 }
 function drag(event){
  const p=motion.current.pointer;
  if(!p||p.id!==event.pointerId)return;
  const dx=event.clientX-p.x,dy=event.clientY-p.y;
  if(!p.locked){
   if(p.touch&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){end(event);return}
   if(Math.hypot(dx,dy)<4)return;
   p.locked=true;event.currentTarget.setPointerCapture(event.pointerId);
  }
  change(p.yaw+dx*.105,p.pitch+(p.touch?dy*.11+dx*.018:dy*.10));
 }
 function end(event){
  const m=motion.current;
  if(m.pointer?.id!==event.pointerId)return;
  m.pointer=null;change(m.yaw,m.pitch);
 }
 function keys(event){
  if(state!=="ready")return;
  const m=motion.current,yaw=profile.carryOrbit?m.yaw:m.yaw+baseYaw(m,profile),pitch=profile.carryOrbit?m.pitch:m.pitch+basePitch(m,profile);
  switch(event.key){
   case "ArrowLeft":change(yaw-2,pitch);break;
   case "ArrowRight":change(yaw+2,pitch);break;
   case "ArrowUp":change(yaw,pitch+2);break;
   case "ArrowDown":change(yaw,pitch-2);break;
   case "Home":case "Escape":change(0,0);break;
   default:return;
  }event.preventDefault();
 }
 return <>
  <div ref={panel} className={"mw-galaxy-view mw-"+subject+"-display"} data-galaxy-pose={subject} data-galaxy-state={state}>
   {state!=="ready"&&study.src&&<Image src={study.src} alt={study.alt} width={study.width} height={study.height} sizes={sizes}/>}
   {state==="loading"&&!study.src&&<span className="mw-comet-loading" role="status">Loading 3D nucleus…</span>}
   <canvas ref={canvas} className="mw-galaxy-canvas" tabIndex={state==="ready"?0:-1}
     aria-label={"Interactive "+study.name} aria-describedby={"mw-"+subject+"-help"} aria-hidden={state!=="ready"||undefined}
     onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end}
     onPointerLeave={event=>{if(!motion.current.pointer?.locked)end(event)}} onKeyDown={keys}/>
  </div>
  <span className="mw-gallery-hint" id={"mw-"+subject+"-help"}>Arrow keys slightly change the view. {profile.carryOrbit?"Home or Escape removes your adjustment. The planet turns on its own axis while the camera moves gently around it.":"Home or Escape restores the starting view. The globe turns around its own axis."}</span>
  {state==="fallback"&&<p className="mw-galaxy-fallback" role="status">3D unavailable here.{study.src ? " The still shows the starting view of "+study.name+"." : " Open 3D Studio to try the nucleus."}</p>}
 </>;
}

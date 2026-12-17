"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {useArticleModel} from "./galaxy-views";

const shortest=deg=>((deg+180)%360+360)%360-180;
const clamp=(val,min,max)=>Math.max(min,Math.min(max,val));
const returnTime=1450, resumeDelay=1350, maxFpsInterval=32;
const ease=x=>x*x*x*(x*(x*6-15)+10);

export default function SagittariusArticleView({study,sizes,subject="sagittarius"}){
 const earth=subject==="earth";
 const panel=useRef(null),canvas=useRef(null),pool=useArticleModel();
 const motion=useRef({yaw:0,pitch:0,rotation:0,anchorYaw:0,anchorPitch:0,active:null,mode:"orbit",idleAt:0,resetAt:0,last:0,kick:null});
 const [state,setState]=useState("waiting");
 useEffect(()=>{
  const m=motion.current,p=panel.current,out=canvas.current,reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let mounted=true, near=false,visible=false,requested=false,renderer=null,ready=false,raf=0,lastDraw=0,dirty=true,wasReduced=reduced.matches;
  function schedule(){
   if(!mounted||raf||!renderer||!visible||document.hidden)return;
   if(reduced.matches&&!dirty)return;
   raf=requestAnimationFrame(draw);
  }
  function draw(now){
   raf=0;
   if(!renderer||!visible||document.hidden)return;
   if(wasReduced!==reduced.matches)preference();
   const dt=m.last?Math.min(55,now-m.last):0;m.last=now;
   if(!reduced.matches&&!m.active){
    if(m.mode==="held"&&now>=m.idleAt){
     m.mode=earth?"restart":"return";m.resetAt=now;m.startYaw=shortest(m.yaw);m.startPitch=m.pitch;
    }
    if(m.mode==="restart"){
     // Earth keeps the reader's azimuth, continent and spin phase. Heading
     // changes only through the returning slow orbit, never a camera reset.
     const t=Math.min(1,(now-m.resetAt)/740),ramp=ease(t);
     m.yaw=shortest(m.yaw+dt*.00125*ramp);
     m.rotation=(m.rotation+dt*.0044*ramp)%360;
     // Camera drag can obscure the measured axial tilt. Return the camera to
     // the natural elevation while retaining Earth longitude and spin phase.
     m.pitch=m.startPitch*(1-ramp);
     dirty=true;
     if(t===1){m.mode="orbit";m.anchorYaw=m.yaw;m.anchorPitch=m.pitch;lastDraw=0}
    }
    else if(m.mode==="return"){
     const t=Math.min(1,(now-m.resetAt)/returnTime);
     const weight=1-ease(t);
     m.yaw=m.startYaw*weight;m.pitch=m.startPitch*weight;dirty=true;
     if(t===1){m.mode="orbit";m.yaw=0;m.pitch=0;lastDraw=0}
    } else if(m.mode==="orbit"){
     m.yaw=shortest(m.yaw+dt*(earth ? .00125 : .0027));
     m.pitch=earth ? 0 : 1.35*Math.sin(m.yaw*Math.PI/21);
     if(earth)m.rotation=(m.rotation+dt*.0044)%360;
     dirty=true;
    }
   }
   if(dirty&&(now-lastDraw>=maxFpsInterval||m.active||reduced.matches)){
    try {
     if(renderer.paint(out,subject,m.yaw,m.pitch,m.rotation)){
      out.dataset.yaw=m.yaw.toFixed(2);out.dataset.pitch=m.pitch.toFixed(2);out.dataset.phase=m.mode;
      if(earth)out.dataset.spin=m.rotation.toFixed(2);
      if(!ready){ready=true;setState("ready")}
     }
     dirty=false;lastDraw=now;
    }catch{
     renderer=null;setState("fallback");
    }
   }
   schedule();
  }
  m.kick=()=>{dirty=true;lastDraw=0;schedule()};
  const preload=new IntersectionObserver(([entry])=>{
   near=entry.isIntersecting;
   if(!near||requested)return;
   requested=true;setState("loading");
   pool.load(subject).then(loaded=>{
    if(!mounted)return;
    renderer=loaded; m.kick?.();
   }).catch(()=>{if(mounted)setState("fallback")});
  },{rootMargin:"115px 0px"});
  preload.observe(p);
  function sync(){
   if(!visible||document.hidden){
    if(raf)cancelAnimationFrame(raf);
    raf=0;m.last=0;
   } else m.kick?.();
  }
  const drawObserver=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.08;
   sync();
  },{threshold:[0,.08,.25]});
  drawObserver.observe(p);
  const sizeObserver=new ResizeObserver(()=>m.kick?.());sizeObserver.observe(p);
  const preference=()=>{
    wasReduced=reduced.matches;
    m.yaw=0;m.pitch=0;m.anchorYaw=0;m.anchorPitch=0;m.rotation=0;m.mode=reduced.matches?"held":"orbit";m.idleAt=0;m.last=0;m.kick?.();
  };
  reduced.addEventListener("change",preference);
  document.addEventListener("visibilitychange",sync);
  return ()=>{
   mounted=false;if(raf)cancelAnimationFrame(raf);
   preload.disconnect();drawObserver.disconnect();sizeObserver.disconnect();
   reduced.removeEventListener("change",preference);
   document.removeEventListener("visibilitychange",sync);m.kick=null;
  };
 },[pool,subject,earth]);
 function update(yaw,pitch){
  const m=motion.current;m.yaw=shortest(yaw);m.pitch=clamp(pitch,-17,21);
  m.mode="held";m.idleAt=performance.now()+(earth?1080:resumeDelay);m.kick?.();
 }
 function begin(e){
  if(state!=="ready"||e.button!==0)return;
  const m=motion.current;
  m.active={id:e.pointerId,yaw:m.yaw,pitch:m.pitch,x:e.clientX,y:e.clientY,locked:false,touch:e.pointerType==="touch"};
  update(m.yaw,m.pitch);
 }
 function drag(e){
  const p=motion.current.active;
  if(!p||p.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!p.locked){
   if(p.touch&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){end(e);return}
   if(Math.hypot(dx,dy)<4)return;
   p.locked=true;e.currentTarget.setPointerCapture(e.pointerId);
  }
  update(p.yaw+dx*.19,p.pitch+(p.touch?dx*.038:dy*.125));
 }
 function end(e){
  const m=motion.current;
  if(m.active?.id!==e.pointerId)return;
  m.active=null;update(m.yaw,m.pitch);
 }
 function keys(e){
  if(state!=="ready")return;
  const m=motion.current;
  switch(e.key){
   case "ArrowLeft":update(m.yaw-5,m.pitch);break;
   case "ArrowRight":update(m.yaw+5,m.pitch);break;
   case "ArrowUp":update(m.yaw,m.pitch+3);break;
   case "ArrowDown":update(m.yaw,m.pitch-3);break;
   case "Home":case "Escape":update(0,0);break;
   default:return;
  }e.preventDefault();
 }
 return <>
  <div ref={panel} className="mw-galaxy-view" data-galaxy-pose={subject} data-galaxy-state={state}
   aria-busy={earth&&(state==="waiting"||state==="loading")||undefined}>
   {(earth ? state==="fallback" : state!=="ready")&&<Image src={study.src} alt={study.alt} width={study.width} height={study.height} sizes={sizes}/>}
   <canvas ref={canvas} className="mw-galaxy-canvas" tabIndex={state==="ready"?0:-1} aria-hidden={state!=="ready"||undefined}
     aria-label={earth?"Interactive Earth with sunlight and city lights":"Interactive Sagittarius A* light-bending simulation"} aria-describedby={"mw-"+subject+"-help"}
     onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end}
     onPointerLeave={e=>{if(!motion.current.active?.locked)end(e)}} onKeyDown={keys}/>
  </div>
  <span className="mw-gallery-hint" id={"mw-"+subject+"-help"}>Arrow keys change the camera. Home or Escape restores its starting view. Automatic movement respects reduced motion.</span>
  {state==="fallback"&&<p className="mw-galaxy-fallback" role="status">3D unavailable here. The still shows the model’s starting angle.</p>}
 </>;
}

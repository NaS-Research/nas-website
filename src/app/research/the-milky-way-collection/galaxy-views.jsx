"use client";
import {createContext,useContext,useEffect,useRef,useState} from "react";
import Image from "next/image";
import {createArticleModelBytes} from "./article-model-bytes";

const Shared=createContext(null);
export function useArticleModel(){return useContext(Shared)}
export function ArticleGalaxyProvider({children}) {
  const render=useRef(null), surface=useRef(null), requests=useRef(new Map()), bytes=useRef(null);
  function modelBytes(){return bytes.current??=createArticleModelBytes();}
  if(render.current===null){
    render.current={
      load(kind="galaxy"){
        if(!requests.current.has(kind)){
          const controller=new AbortController(), loader=modelBytes();
          loader.promote(kind);
          if(!surface.current)surface.current=import("./galaxy-renderer").then(m=>({view:m.createPreviewSurface(),module:m}));
          const pending=surface.current.then(({view,module})=>kind==="sagittarius"
            ? module.createEditorialBlackHole(controller.signal,view,loader.read)
            : kind==="saturn" ? module.createEditorialSaturn(controller.signal,view,loader.read)
            : kind==="charon" ? module.createEditorialCharon(controller.signal,view,loader.read)
            : kind==="uranus"||kind==="jupiter" ? module.createEditorialDeckPlanet(controller.signal,view,kind,loader.read)
            : kind==="earth" ? module.createEditorialEarth(controller.signal,view,loader.read)
            : kind==="comet" ? module.createEditorialCometNucleus(controller.signal,view,loader.read)
            : module.createEditorialGalaxy(controller.signal,view,loader.read));
          requests.current.set(kind,{controller,pending});
        }
        return requests.current.get(kind).pending;
      }
    };
  }
  useEffect(()=>{
   const loader=modelBytes();loader.start();
   const heavy=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
     loader.approach(entry.target.dataset.galaxyPose);
     heavy.unobserve(entry.target);
    }
   },{rootMargin:"720px 0px"});
   for(const panel of document.querySelectorAll('.mw-release [data-galaxy-pose="sagittarius"],.mw-release [data-galaxy-pose="charon"]'))heavy.observe(panel);
   return ()=> {
    heavy.disconnect();
    loader.dispose();if(bytes.current===loader)bytes.current=null;
    const active=[...requests.current.values()], underlying=surface.current;
    requests.current.clear();surface.current=null;
    for(const job of active)job.controller.abort();
    Promise.allSettled(active.map(job=>job.pending.then(v=>v.dispose()))).then(()=>underlying?.then(({view})=>view.dispose(),()=>{}));
   };
  },[]);
  return <Shared.Provider value={render.current}>{children}</Shared.Provider>;
}

const clamp=(x,radius)=>Math.max(-radius,Math.min(radius,x));

export function ArticleGalaxyView({study,pose,sizes}) {
  const pool=useArticleModel(),canvas=useRef(null),host=useRef(null);
  const controls=useRef({yaw:0,pitch:0,spin:0,pointer:null,mode:"spin",idleAt:0,recenterElapsed:0,update:null});
  const [state,setState]=useState("waiting");
  const id="mw-galaxy-"+pose;
  useEffect(()=>{
    const control=controls.current;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let mounted=true,requested=false,renderer=null,ready=false,visible=false,ratio=0,frame=0,last=0,lastDraw=0,dirty=true;
    function schedule(){
      if(!mounted||!visible||document.hidden||!renderer||frame)return;
      if((reduced.matches||control.pointer)&&!dirty)return;
      frame=requestAnimationFrame(draw);
    }
    function update(){dirty=true;schedule();}
    control.update=update;
    function draw(now){
      frame=0;
      if(!mounted||!visible||document.hidden||!renderer)return;
      const elapsed=last?Math.min(82,now-last):0;
      last=now;
      if(!reduced.matches&&!control.pointer){
        if(control.mode==="held"&&now>=control.idleAt){
          control.mode="return";control.startYaw=control.yaw;control.startPitch=control.pitch;control.recenterElapsed=0;dirty=true;
        }
        if(control.mode==="return"){
          control.recenterElapsed+=elapsed;
          const t=Math.min(1,control.recenterElapsed/1050), keep=1-t*t*t*(t*(t*6-15)+10);
          control.yaw=control.startYaw*keep;control.pitch=control.startPitch*keep;dirty=true;
          if(t===1){control.yaw=0;control.pitch=0;control.mode="spin";}
        }else if(control.mode==="spin"){
          // This is an illustrative rotation of the reconstruction, not
          // a simulation of the differential orbits of stars and gas.
          control.spin=(control.spin+elapsed*.0033)%360;dirty=true;
        }
      }
      const frameBudget=control.mode==="spin" ? (ratio<.44?94:56) : 38;
      if(dirty&&(now-lastDraw>=frameBudget||control.pointer||reduced.matches)){
        try{
          const el=canvas.current;
          if(renderer.paint(el,pose,control.yaw,control.pitch,control.spin)){
            el.dataset.yaw=control.yaw.toFixed(2);el.dataset.pitch=control.pitch.toFixed(2);
            el.dataset.spin=control.spin.toFixed(2);el.dataset.phase=control.mode;
            if(!ready){ready=true;setState("ready")}
          }
          dirty=false;lastDraw=now;
        }catch{
          ready=false;renderer=null;setState("fallback");
        }
      }
      schedule();
    }
    function sync(){
      if(!visible||document.hidden){
        if(frame)cancelAnimationFrame(frame);
        frame=0;last=0;
      }else update();
    }
    const preload=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||requested)return;
      requested=true;setState("loading");
      pool.load().then(view=>{
        if(!mounted)return;
        renderer=view;sync();
      }).catch(()=>{if(mounted)setState("fallback")});
    },{rootMargin:"120px 0px"});
    const view=new IntersectionObserver(([entry])=>{
      ratio=entry.intersectionRatio;
      visible=entry.isIntersecting&&ratio>=.10;sync();
    },{threshold:[0,.10,.44,.70]});
    preload.observe(host.current);view.observe(host.current);
    const size=new ResizeObserver(update);size.observe(host.current);
    function preference(){
      last=0;control.idleAt=performance.now()+1050;update();
    }
    reduced.addEventListener("change",preference);document.addEventListener("visibilitychange",sync);
    return ()=>{
      mounted=false;preload.disconnect();view.disconnect();size.disconnect();
      if(frame)cancelAnimationFrame(frame);
      reduced.removeEventListener("change",preference);document.removeEventListener("visibilitychange",sync);
      control.update=null;
    };
  },[pool,pose]);
  function change(yaw,pitch) {
    const control=controls.current;
    control.yaw=clamp(yaw,8);
    control.pitch=clamp(pitch,pose==="edge"?4:7);
    control.mode="held";control.idleAt=performance.now()+1050;control.update?.();
  }
  function begin(event){
    if(state!=="ready"||event.button!==0)return;
    const c=controls.current;
    c.pointer={id:event.pointerId,x:event.clientX,y:event.clientY,yaw:c.yaw,pitch:c.pitch,locked:false,touch:event.pointerType==="touch"};
    change(c.yaw,c.pitch);
  }
  function drag(event){
    const p=controls.current.pointer;
    if(!p||event.pointerId!==p.id)return;
    const dx=event.clientX-p.x,dy=event.clientY-p.y;
    if(!p.locked){
      if(p.touch&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){end(event);return}
      if(Math.hypot(dx,dy)<4)return;
      p.locked=true;event.currentTarget.setPointerCapture(event.pointerId);
    }
    change(p.yaw+dx*.105,p.pitch+(p.touch?dx*.038:dy*.09));
  }
  function end(event){
    const c=controls.current;
    if(c.pointer?.id!==event.pointerId)return;
    c.pointer=null;change(c.yaw,c.pitch);
  }
  function keys(event){
    if(state!=="ready")return;
    const c=controls.current;
    switch(event.key){
      case "ArrowLeft":change(c.yaw-2,c.pitch);break;
      case "ArrowRight":change(c.yaw+2,c.pitch);break;
      case "ArrowUp":change(c.yaw,c.pitch+2);break;
      case "ArrowDown":change(c.yaw,c.pitch-2);break;
      case "Home":case "Escape":change(0,0);break;
      default:return;
    }
    event.preventDefault();
  }
  return <>
    <div className="mw-galaxy-view" ref={host} data-galaxy-pose={pose} data-galaxy-state={state}>
      {state!=="ready"&&<Image src={study.src} alt={study.alt} width={study.width} height={study.height} sizes={sizes}/>}
      <canvas ref={canvas} className="mw-galaxy-canvas" tabIndex={state==="ready"?0:-1}
        aria-hidden={state!=="ready" || undefined} aria-label={pose==="edge"?"Live view of the Milky Way edge-on":"Live view of the Milky Way above the disk"}
        aria-describedby={id+"-help"} onPointerDown={begin} onPointerMove={drag} onPointerUp={end}
        onPointerCancel={end} onPointerLeave={event=>{if(!controls.current.pointer?.locked)end(event)}} onKeyDown={keys}/>
    </div>
    <span className="mw-gallery-hint" id={id+"-help"}>Use arrow keys to change the viewing angle slightly. The model pauses, returns to its starting angle, and then continues turning. Home or Escape restores the angle immediately.</span>
    {state==="fallback"&&<p className="mw-galaxy-fallback" role="status">3D unavailable here. The still shows the same starting angle.</p>}
  </>;
}

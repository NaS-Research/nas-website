"use client";
import Image from "next/image";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {observeHeroVideos} from "./hero-video-client";

function Art({study, sizes, preload = false}) {
  return <Image src={study.src} alt={study.alt} width={study.width} height={study.height} sizes={sizes} unoptimized={preload} loading={preload ? "eager" : undefined} />;
}

export function HeroGallery({items}) {
  const track=useRef(null), engine=useRef({hover:false,focus:false,manual:false,inputUntil:0});
  const syncVideos=useRef(null);
  const [announcement,setAnnouncement]=useState("");
  const [hovered,setHovered]=useState(null), [focused,setFocused]=useState(null);
  const highlight=hovered ?? focused;
  useEffect(()=>{
    if(!items.some(item=>item.motion))return;
    const videos=observeHeroVideos(track.current,()=>engine.current.manual);
    syncVideos.current=videos.update;
    return ()=>{syncVideos.current=null;videos.dispose()};
  },[items]);
  useLayoutEffect(()=>{
    const el=track.current;
    const controls=engine.current, media=matchMedia("(prefers-reduced-motion: reduce)");
    const copies=[...el.querySelectorAll("[data-copy]")];
    const speed=24, rebaseEvery=8;
    let period=0,pos=0,velocity=0,raf,last=0,visible=false,ready=false,applied=0,offset=0;
    const center=node=>node.parentElement.offsetLeft+node.offsetLeft+(node.offsetWidth-el.clientWidth)/2;
    function transform(shift){
      if(Math.abs(shift-offset)<.001)return;
      offset=shift;
      // Fractional compositor motion, not alternating 0/1px native-scroll
      // writes. Keep each discrete rebase visually at the same position.
      for(const copy of copies)copy.style.transform=shift ? `translate3d(${shift}px,0,0)` : "";
    }
    function write(current,flush=false) {
      if(flush || current<applied || current-applied>=rebaseEvery) {
        el.scrollLeft=flush ? Math.round(current) : Math.floor(current);
        applied=el.scrollLeft;
      }
      transform(flush ? 0 : applied-current);
      if(flush)pos=applied;
    }
    function adoptNative(){
      const native=el.scrollLeft;
      if(Math.abs(native-applied)<.5)return;
      pos=applied=native;
      transform(0);
    }
    function takeOver(){
      adoptNative();
      write(pos,true);
      velocity=0;
    }
    controls.takeOver=takeOver;
    function layout() {
      const next=copies[1].getBoundingClientRect().left-copies[0].getBoundingClientRect().left;
      if (!next || next===period) return;
      const previous=period; period=next;
      pos=ready ? pos*period/previous : center(copies[1].children[1]);
      write(pos,true);ready=true;
    }
    function tick(now){
      raf=undefined;
      if(!visible||document.hidden||media.matches){last=0;velocity=0;return}
      const dt=last?Math.min(45,now-last):0;last=now;
      const externalInput=now<controls.inputUntil;
      const waiting=controls.hover||controls.focus||controls.manual||externalInput;
      const target=waiting?0:speed;
      velocity+=(target-velocity)*(1-Math.exp(-dt/(waiting?143:240)));
      if(waiting&&velocity<0.5)velocity=0;
      if(velocity>0&&!externalInput&&period){
        pos+=dt*velocity/1000;
        if(!waiting) pos=period+((pos%period)+period)%period;
        write(pos);
      }else if(externalInput){adoptNative();velocity=0}
      raf=requestAnimationFrame(tick);
    }
    function syncMotion(){
      const running=visible&&!document.hidden&&!media.matches;
      if(running&&raf===undefined)raf=requestAnimationFrame(tick);
      if(!running&&raf!==undefined){cancelAnimationFrame(raf);raf=undefined;velocity=0;last=0}
      if(media.matches)write(pos,true);
    }
    layout();
    const size=new ResizeObserver(layout);size.observe(el);
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncMotion();});
    view.observe(el); el.addEventListener("scroll",adoptNative,{passive:true});media.addEventListener("change",syncMotion);document.addEventListener("visibilitychange",syncMotion);syncMotion();
    return ()=>{
      if(raf!==undefined)cancelAnimationFrame(raf);
      size.disconnect();view.disconnect();
      el.removeEventListener("scroll",adoptNative);
      media.removeEventListener("change",syncMotion);document.removeEventListener("visibilitychange",syncMotion);
      controls.takeOver=undefined;transform(0);
    };
  },[]);
  function enter(event,id) {
    if(event.pointerType==="touch")return;
    engine.current.hover=true;setHovered(id);
  }
  function exit() {
    engine.current.hover=false;setHovered(null);
  }
  function move(event) {
    if(event.key==="Escape"){
      engine.current.manual=true;
      syncVideos.current?.();
      setAnnouncement("Movement stopped. Press Space on the image strip to resume.");
      return;
    }
    if(event.key===" " && event.target===track.current){
      event.preventDefault();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const stopped=!engine.current.manual;
      engine.current.manual=stopped;
      syncVideos.current?.();
      setAnnouncement(stopped?"Movement stopped. Press Space to resume.":"Automatic movement will resume when the strip loses focus.");
      return;
    }
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    const el=track.current;
    engine.current.takeOver?.();
    const all=[...el.querySelectorAll("[data-hero-tile]")];
    const center=node=>node.offsetLeft+node.parentElement.offsetLeft+(node.offsetWidth-el.clientWidth)/2;
    const positions=all.map(center);
    const origin=positions.reduce((i,x,j)=>Math.abs(x-el.scrollLeft)<Math.abs(positions[i]-el.scrollLeft)?j:i,0);
    const picked=event.key==="Home"?0:event.key==="End"?items.length-1:(origin+(event.key==="ArrowRight"?1:-1)+all.length)%items.length;
    const tile=all[items.length+picked];
    engine.current.inputUntil=performance.now()+800;
    el.scrollTo({left:center(tile),behavior:"instant"});
    if(event.target!==el)tile.focus({preventScroll:true});
  }
  function deferMotion(event) {
    if(event.type==="wheel"||event.pointerType==="touch"){
      if(event.type==="wheel"||event.type==="pointerdown")engine.current.takeOver?.();
      engine.current.inputUntil=performance.now()+1250;
    }
  }
  return <section className="mw-hero-gallery" aria-label="Featured models" aria-describedby="mw-gallery-hint">
    <p id="mw-gallery-hint" className="mw-gallery-hint">Swipe or use the Left and Right arrow keys to browse. Escape stops movement, and Space on the strip resumes it. Each image opens its model in 3D Studio.</p>
    <span className="mw-gallery-hint" role="status">{announcement}</span>
    <div ref={track} className="mw-hero-strip" tabIndex={0} aria-keyshortcuts="ArrowLeft ArrowRight Home End Escape Space" aria-describedby="mw-gallery-hint" onKeyDown={move} onPointerLeave={exit}
      onWheel={deferMotion} onPointerDown={deferMotion} onPointerUp={deferMotion} onPointerCancel={deferMotion}
      onFocusCapture={event=>{engine.current.focus=true;setFocused(event.target.closest("[data-hero-tile]")?.dataset.heroTile ?? null)}}
      onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget)){engine.current.focus=false;setFocused(null)}}}
      data-highlighted={highlight != null || undefined}>
      {[0,1,2].map(copy=><div className="mw-hero-copy" key={copy} data-copy={copy} aria-hidden={copy!==1||undefined}>
        {items.map(study=>{
          const id=copy+"-"+study.id;
          return <a className="mw-hero-tile" key={study.id} href={"https://nasresearch.bio"+study.href}
            tabIndex={copy===1?0:-1} aria-label={study.name+" in 3D Studio"} data-hero-tile={id}
            data-motion={study.motion} data-motion-id={study.motion ? study.id : undefined}
            data-lit={id===highlight||undefined}
            onMouseDown={copy!==1?event=>event.preventDefault():undefined}
            onPointerEnter={event=>enter(event,id)}
            onPointerLeave={event=>{if(event.pointerType!=="touch"&&!event.relatedTarget?.closest?.("[data-hero-tile]"))exit()}}>
            <span className="mw-hero-caption" aria-hidden="true">{study.name}</span>
            <span className="mw-hero-frame"><Art study={study} sizes="(max-width:760px) 80vw, 42vw" preload />{study.motion&&<span className="mw-hero-video-layer" aria-hidden="true" />}</span>
          </a>;
        })}
      </div>)}
    </div>
  </section>;
}

export function ModelDeck({items}) {
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const study = items[index];
  const step = delta => setIndex(i => (i + delta + items.length) % items.length);
  return <div className="mw-deck" role="region" aria-label="A closer look: model slide deck"
    onKeyDown={event => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1); } }}>
    <figure className="mw-figure">
      <div className="mw-deck-stage" onTouchStart={e => {start.current = e.changedTouches[0]?.clientX;}}
        onTouchEnd={e => {const x = e.changedTouches[0]?.clientX; if (start.current != null && x != null && Math.abs(x-start.current) > 46) step(x > start.current ? -1 : 1); start.current = null;}}>
        <Art study={study} sizes="(max-width:650px) 100vw, 1200px" />
      </div>
      <figcaption className="mw-deck-caption" aria-live="polite">
        <div><strong>{study.name}</strong><p>{study.caption}</p></div>
        <a className="mw-studio-link" href={study.href}>Open in 3D Studio</a>
      </figcaption>
    </figure>
    <div className="mw-deck-control">
      <button type="button" onClick={() => step(-1)} aria-label="Previous study">Previous</button>
      <span>{index + 1} of {items.length}</span>
      <button type="button" onClick={() => step(1)} aria-label="Next study">Next</button>
    </div>
    <div className="mw-thumbs" aria-label="Choose a model study">
      {items.map((entry, i) => <button key={entry.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
        <Art study={entry} sizes="140px"/><span>{entry.name}</span>
      </button>)}
    </div>
  </div>;
}

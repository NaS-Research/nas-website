"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import SaturnArticleView from "./saturn-article-view";

const moods=[{id:"telescope",label:"Telescope View"},{id:"nucleus",label:"Nucleus"}];
import {articleCometFilm as film} from "./article-delivery";
const poster="/research/the-milky-way-collection/comet-film-opening.webp";
const sizes="(max-width:650px) calc(100vw - 40px), (max-width:1360px) 78vw, 1280px";
const nucleusStudy={name:"comet nucleus"};

function TelescopeFilm(){
 const parent=useRef(null),video=useRef(null);
 const [onScreen,setOnScreen]=useState(false),[armed,setArmed]=useState(false),[ready,setReady]=useState(false);
 const [blocked,setBlocked]=useState(false),[paused,setPaused]=useState(false);
 useEffect(()=>{
  const pref=matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false;
  const sync=()=>{
   const permit=!pref.matches;
   if(!permit){setArmed(false);setReady(false);}
   else if(visible&&!document.hidden)setArmed(true);
   setOnScreen(permit&&visible&&!document.hidden);
  };
  const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.12;sync()},{threshold:[0,.12]});
  watch.observe(parent.current);
  pref.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  const leave=()=>video.current?.pause();
  return ()=>{
   leave();watch.disconnect();pref.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);
  };
 },[]);
 useEffect(()=>{
  const v=video.current;
  if(!v)return;
  v.muted=true;v.defaultMuted=true;
  if(onScreen&&!paused){v.play().catch(()=>{/* A rejected autoplay leaves the exact still visible. */});}
  else v.pause();
  return ()=>v.pause();
 },[armed,onScreen,paused,blocked]);
 function keys(event){
  if(event.key==="Escape"){setPaused(true);return;}
  if(event.key===" "&&armed&&!blocked){event.preventDefault();setPaused(x=>!x);}
 }
 return <div className="mw-comet-film" ref={parent} onKeyDown={keys}
  tabIndex={armed&&!blocked?0:undefined} aria-label="Telescope View, animated comet" aria-describedby="mw-comet-animation-note">
  <Image src={poster} alt="A bright comet coma with a broad dust tail and a narrower blue ion tail" width={1440} height={810} sizes={sizes}/>
  {armed&&!blocked&&<video ref={video} src={film} muted playsInline loop preload="none" disablePictureInPicture
    aria-hidden="true" data-ready={ready||undefined} onPlaying={()=>setReady(true)}
    onError={()=>{setReady(false);setBlocked(true)}}/>}
 </div>;
}

export default function ArticleCometViews(){
 const [active,setActive]=useState("telescope");
 const tabs=useRef([]);
 function keys(event){
  const options=["ArrowLeft","ArrowRight","Home","End"];
  if(!options.includes(event.key))return;
  const i=event.key==="Home"?0:event.key==="End"?1:active==="telescope"?1:0;
  event.preventDefault();setActive(moods[i].id);tabs.current[i]?.focus({preventScroll:true});
 }
 return <figure className="mw-figure mw-comet-feature" data-article-model="active-comet">
  <div className="mw-comet-tabs" role="tablist" data-active-view={active} aria-label="Comet views" onKeyDown={keys}>
   {moods.map(({id,label},i)=><button type="button" key={id} ref={el=>{tabs.current[i]=el}}
    id={"mw-comet-tab-"+id} role="tab" aria-controls={"mw-comet-pane-"+id}
    aria-selected={active===id} tabIndex={active===id?0:-1} onClick={()=>setActive(id)}>{label}</button>)}
  </div>
  <span id="mw-comet-animation-note" className="mw-gallery-hint">The silent film loops when visible. Space pauses or plays it; Escape pauses it. A still is shown if reduced motion is enabled.</span>
  <div className="mw-comet-viewport">
   <div className="mw-comet-pane" id="mw-comet-pane-telescope" role="tabpanel" aria-labelledby="mw-comet-tab-telescope" hidden={active!=="telescope"}>
    {active==="telescope"&&<TelescopeFilm/>}
   </div>
   <div className="mw-comet-pane" id="mw-comet-pane-nucleus" role="tabpanel" aria-labelledby="mw-comet-tab-nucleus" hidden={active!=="nucleus"}>
    {active==="nucleus"&&<SaturnArticleView study={nucleusStudy} sizes={sizes} subject="comet"/>}
   </div>
  </div>
  <figcaption>{active==="telescope"
   ? "Telescope View: A broad dust tail and a thinner blue ion tail extend from the glowing coma."
   : "Nucleus: The same illustrative comet’s rocky core, without the coma or tails."}</figcaption>
 </figure>;
}

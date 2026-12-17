'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {advanceFeaturedRotation, FEATURED_TERM_INTERVAL, FEATURED_TERM_RECHECK, startFeaturedRotation} from '@/lib/featured-terminology.mjs';

const dictionaryPath = '/institute/medical-terminology';
const emptyState = {terms:[],rotation:{current:null,remaining:[]},signature:'',status:'loading'};
function usePreviewConditions(ref) {
 const [visible,setVisible] = useState(false);
 const [inView,setInView] = useState(false);
 const [reduced,setReduced] = useState(true);
 useEffect(() => {
  const pageVisibility = () => setVisible(!document.hidden);
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionPreference = () => setReduced(media.matches);
  pageVisibility(); motionPreference();
  document.addEventListener('visibilitychange',pageVisibility);
  media.addEventListener('change',motionPreference);
  return () => {
   document.removeEventListener('visibilitychange',pageVisibility);
   media.removeEventListener('change',motionPreference);
  };
 },[]);
 useEffect(() => {
  const section = ref.current;
  if (!section) return;
  if (typeof IntersectionObserver !== 'function') {setInView(true);return;}
  const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio>=.08)),{threshold:.08});
  observer.observe(section);
  return () => observer.disconnect();
 },[ref]);
 return {visible,inView,reduced};
}

function useFeaturedDictionary(entitled, visible) {
 const [snapshot,setSnapshot] = useState(emptyState);
 useEffect(() => {
  if (!entitled) {setSnapshot(emptyState); return;}
  if (!visible) return;
  let active=true, inflight;
  async function refresh() {
   if (inflight) return;
   const controller=new AbortController();
   inflight=controller;
   const deadline=window.setTimeout(()=>controller.abort(),10000);
   try {
    const response = await fetch('/api/member/terminology-featured',{credentials:'same-origin',cache:'no-store',signal:controller.signal});
    if (!active) return;
    if ([401,403,404].includes(response.status)) {
     setSnapshot({...emptyState,status:'denied'});
     return;
    }
    if (!response.ok) throw new Error('Preview unavailable');
    const result=await response.json();
    if (!active) return;
    const terms=Array.isArray(result.terms)?result.terms:[];
    const signature=JSON.stringify(terms);
    setSnapshot(previous=>previous.signature===signature
     ? {...previous,status:'ready'}
     : {terms,rotation:startFeaturedRotation(terms),signature,status:'ready'});
   } catch {
    if (active) setSnapshot({...emptyState,status:'unavailable'});
   } finally {window.clearTimeout(deadline);inflight=undefined;}
  }
  // On a resumed tab, stop showing old terms until Auth confirms the session again.
  setSnapshot(previous=>({...previous,status:'loading'}));
  void refresh();
  const renewal=window.setInterval(refresh,FEATURED_TERM_RECHECK);
  return () => {active=false;window.clearInterval(renewal);inflight?.abort();};
 },[entitled,visible]);
 return [snapshot,setSnapshot];
}

export default function WorkspaceMedicalTerminology({member}) {
 const section=useRef(null);
 const {visible,inView,reduced}=usePreviewConditions(section);
 const [paused,setPaused]=useState(false);
 const [hovered,setHovered]=useState(false);
 const [focused,setFocused]=useState(false);
 const entitled = member.authenticated===true && member.footerPath==='/account' &&
  member.footerPreviewLinks?.some(link=>link.href===dictionaryPath);
 const [snapshot,setSnapshot]=useFeaturedDictionary(Boolean(entitled),visible);
 const ready=Boolean(entitled) && snapshot.status==='ready';
 const term=ready ? snapshot.terms[snapshot.rotation.current] : undefined;
 const canAdvance=ready && snapshot.terms.length>1;
 const automaticallyRotating=canAdvance && visible && inView && !reduced && !paused && !hovered && !focused;
 const advance = () => setSnapshot(previous=>({...previous,
  rotation:advanceFeaturedRotation(previous.rotation,previous.terms.length)}));
 useEffect(() => {
  if (!automaticallyRotating) return;
  const timer=window.setTimeout(()=>{
   // Observer callbacks may lag rapidly scrolling viewports. Check the live rect too.
   const rect=section.current?.getBoundingClientRect();
   if (document.hidden || !rect || rect.bottom<=0 || rect.top>=window.innerHeight ||
       rect.right<=0 || rect.left>=window.innerWidth) return;
   setSnapshot(previous=>({...previous,
    rotation:advanceFeaturedRotation(previous.rotation,previous.terms.length)}));
  },FEATURED_TERM_INTERVAL);
  return () => window.clearTimeout(timer);
 },[automaticallyRotating,snapshot.rotation,setSnapshot]);

 if (member.status==='guest' || (member.status==='ready' && !entitled) || snapshot.status==='denied') return null;
 return <section className="workspace-terminology" aria-labelledby="workspace-terminology-heading" ref={section}
  onPointerEnter={event=>{if (event.pointerType==='mouse') setHovered(true);}}
  onPointerLeave={()=>setHovered(false)}
  onFocus={()=>setFocused(true)} onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);}}>
  <div className="workspace-terminology__intro">
   <h2 id="workspace-terminology-heading">Medical Terminology</h2>
   <p>Learn to read, say, and understand medical terms.</p>
  </div>
  <figure className="workspace-terminology__sample">
   <div className="workspace-terminology__sample-top">
    <p className="workspace-terminology__kicker">A word, decoded</p>
    {canAdvance && <button type="button" className="workspace-terminology__rotation"
      aria-label={reduced?'Next term':paused?'Resume rotation':'Pause rotation'}
      onClick={reduced?advance:()=>setPaused(value=>!value)}>{reduced?'Next term':paused?'Resume':'Pause'}</button>}
   </div>
   <div className="workspace-terminology__sample-body" aria-live={reduced?'polite':'off'}>
    <div className={'workspace-terminology__word'+(term?.title.length>34?' workspace-terminology__word--long':term?.title.length>18?' workspace-terminology__word--medium':'')}>
     <span>{term?.title || 'Dictionary preview'}</span>
    </div>
    <div className="workspace-terminology__root-slot">
     {term?.roots.length>0 && <dl className="workspace-terminology__roots">
      {term.roots.map(({label,meaning},index)=><div key={index}><dt>{label}</dt><dd>{meaning}</dd></div>)}
     </dl>}
    </div>
    <p className="workspace-terminology__definition"><span>{term?.definition || (ready?'':'The preview loads when the dictionary is available.')}</span></p>
   </div>
  </figure>
  <Link className="workspace-terminology__action" href={dictionaryPath} prefetch={false}>Open dictionary</Link>
 </section>;
}

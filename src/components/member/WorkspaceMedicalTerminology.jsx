'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {advanceFeaturedRotation, FEATURED_TERM_INTERVAL, FEATURED_TERM_RECHECK, startFeaturedRotation} from '@/lib/featured-terminology.mjs';

const dictionaryPath = '/institute/medical-terminology';
const emptyState = {terms:[],rotation:{current:null,remaining:[]},signature:'',status:'loading',previousIndex:null};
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

function useFeaturedDictionary(canRequest, visible) {
 const [snapshot,setSnapshot] = useState(emptyState);
 useEffect(() => {
  if (!canRequest) {setSnapshot(emptyState); return;}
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
     : {...emptyState,terms,rotation:startFeaturedRotation(terms),signature,status:'ready'});
   } catch {
    if (active) setSnapshot({...emptyState,status:'unavailable'});
   } finally {window.clearTimeout(deadline);inflight=undefined;}
  }
  // On a resumed tab, stop showing old terms until Auth confirms the session again.
  setSnapshot(previous=>({...previous,status:'loading'}));
  void refresh();
  const renewal=window.setInterval(refresh,FEATURED_TERM_RECHECK);
  return () => {active=false;window.clearInterval(renewal);inflight?.abort();};
 },[canRequest,visible]);
 return [snapshot,setSnapshot];
}

function advancePreview(snapshot) {
 return {...snapshot,previousIndex:snapshot.rotation.current,
  rotation:advanceFeaturedRotation(snapshot.rotation,snapshot.terms.length)};
}

function PreviewTerm({term, className, hidden}) {
 return <div className={'workspace-terminology__sample-body '+className} aria-hidden={hidden}>
  <div className={'workspace-terminology__word'+(term.title.length>34?' workspace-terminology__word--long':term.title.length>18?' workspace-terminology__word--medium':'')}>
   <span>{term.title}</span>
  </div>
  <div className="workspace-terminology__root-slot">
   {term.roots.length>0 && <dl className="workspace-terminology__roots">
    {term.roots.map(({label,meaning},index)=><div key={index}><dt>{label}</dt><dd>{meaning}</dd></div>)}
   </dl>}
  </div>
  <p className="workspace-terminology__definition"><span>{term.definition}</span></p>
 </div>;
}

export default function WorkspaceMedicalTerminology({member}) {
 const section=useRef(null);
 const {visible,inView,reduced}=usePreviewConditions(section);
 const entitled = member.authenticated===true && member.footerPath==='/account' &&
  member.footerPreviewLinks?.some(link=>link.href===dictionaryPath);
 // The account page has already gated this component. The endpoint checks the
 // owner again, so the request can run alongside the member bootstrap.
 const canRequest=member.status==='loading' || Boolean(entitled);
 const [snapshot,setSnapshot]=useFeaturedDictionary(canRequest,visible);
 const loading=canRequest && (!entitled || snapshot.status==='loading');
 const ready=Boolean(entitled) && snapshot.status==='ready';
 const term=ready ? snapshot.terms[snapshot.rotation.current] : undefined;
 const previousTerm=ready && !reduced ? snapshot.terms[snapshot.previousIndex] : undefined;
 const canAdvance=ready && snapshot.terms.length>1;
 const automaticallyRotating=canAdvance && visible && inView && !reduced;
 const advance = () => setSnapshot(advancePreview);
 useEffect(() => {
  if (!automaticallyRotating) return;
  const timer=window.setTimeout(()=>{
   // Observer callbacks may lag rapidly scrolling viewports. Check the live rect too.
   const rect=section.current?.getBoundingClientRect();
   if (document.hidden || !rect || rect.bottom<=0 || rect.top>=window.innerHeight ||
       rect.right<=0 || rect.left>=window.innerWidth) return;
   setSnapshot(advancePreview);
  },FEATURED_TERM_INTERVAL);
  return () => window.clearTimeout(timer);
 },[automaticallyRotating,snapshot.rotation,setSnapshot]);

 if (member.status==='guest' || (member.status==='ready' && !entitled) || snapshot.status==='denied') return null;
 return <section className="workspace-terminology" aria-labelledby="workspace-terminology-heading" ref={section}>
  <div className="workspace-terminology__intro">
   <h2 id="workspace-terminology-heading">Medical Terminology</h2>
   <p>Learn to read, say, and understand medical terms.</p>
  </div>
  <figure className="workspace-terminology__sample" aria-hidden={term ? undefined : true} data-loading={loading || undefined}>
   <div className="workspace-terminology__sample-top">
    {term && <p className="workspace-terminology__kicker">A word, decoded</p>}
    {loading && <span className="workspace-terminology__skeleton workspace-terminology__skeleton--kicker"/>}
    {canAdvance && reduced && <button type="button" className="workspace-terminology__rotation"
      onClick={advance}>Next term</button>}
   </div>
   <div className="workspace-terminology__slides" aria-live={reduced?'polite':'off'}>
    {previousTerm && <PreviewTerm key={'out-'+snapshot.rotation.current} term={previousTerm}
      className="workspace-terminology__sample-body--outgoing" hidden/>}
    {term ? <PreviewTerm key={'in-'+snapshot.rotation.current} term={term}
      className={previousTerm?'workspace-terminology__sample-body--incoming':''}/> :
      <div className="workspace-terminology__sample-body">
       {loading && <>
        <span className="workspace-terminology__skeleton workspace-terminology__skeleton--word"/>
        <span className="workspace-terminology__skeleton workspace-terminology__skeleton--roots"/>
        <span className="workspace-terminology__skeleton workspace-terminology__skeleton--definition"/>
       </>}
      </div>}
   </div>
  </figure>
  <Link className="workspace-terminology__action" href={dictionaryPath} prefetch={false}>Open dictionary</Link>
 </section>;
}

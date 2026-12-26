'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {advanceFeaturedRotation, FEATURED_TERM_INTERVAL, FEATURED_TERM_RECHECK, startFeaturedRotation} from '@/lib/featured-terminology.mjs';

const dictionaryPath = '/institute/medical-terminology/glossary';
const emptyState = {terms:[],rotation:{current:null,remaining:[]},signature:'',status:'loading',previousIndex:null};
function usePreviewConditions() {
 const [visible,setVisible] = useState(false);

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
 return {visible,reduced};
}

function useTermTimer(sample, enabled, setSnapshot) {
 useEffect(() => {
  if (!enabled || !sample) return;
  let timer;
  function inView() {
   const rect=sample.getBoundingClientRect();
   return !document.hidden && rect.width>0 && rect.height>0 && rect.bottom>0 &&
    rect.top<window.innerHeight && rect.right>0 && rect.left<window.innerWidth;
  }
  function sync() {
   if (!inView()) {
    window.clearInterval(timer);
    timer=undefined;
   } else if (timer===undefined) {
    timer=window.setInterval(() => {
     if (!inView()) sync();
     else if (!sample.matches(':focus-within, :active') &&
       !(window.matchMedia('(hover: hover)').matches && sample.matches(':hover'))) {
      setSnapshot(advancePreview);
     }
    },FEATURED_TERM_INTERVAL);
   }
  }
  const observer=typeof IntersectionObserver==='function' ? new IntersectionObserver(sync) : null;
  observer?.observe(sample);
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',sync);
  window.addEventListener('pageshow',sync);
  sync();
  return () => {
   window.clearInterval(timer);
   observer?.disconnect();
   window.removeEventListener('scroll',sync);
   window.removeEventListener('resize',sync);
   window.removeEventListener('pageshow',sync);
  };
 },[sample,enabled,setSnapshot]);
}

function useFeaturedDictionary(canRequest, visible) {
 const [snapshot,setSnapshot] = useState(emptyState);
 const freshUntil=useRef(0);
 useEffect(() => {
  if (!canRequest) {freshUntil.current=0; setSnapshot(emptyState); return;}
  if (!visible) {setSnapshot(previous=>({...previous,status:'loading'})); return;}
  let active=true, inflight, retry, renewal, failures=0;
  async function refresh() {
   if (inflight || !active || document.hidden) return;
   const controller=new AbortController();
   inflight=controller;
   const deadline=window.setTimeout(()=>controller.abort(),10000);
   try {
    // A returning tab must reauthorize before showing any cached owner data.
    // Next routes HEAD through the same owner-checked GET without sending the body.
    const authorizeOnly=Date.now()<freshUntil.current;
    const response = await fetch('/api/member/terminology-featured',{
     method:authorizeOnly?'HEAD':'GET', credentials:'same-origin',cache:'no-store',signal:controller.signal
    });
    if (!active) return;
    if ([401,403,404].includes(response.status)) {
     freshUntil.current=0;
     setSnapshot({...emptyState,status:'denied'});
     return;
    }
    if (!response.ok) throw new Error('Preview unavailable');
    if (authorizeOnly) {
     failures=0;
     setSnapshot(previous=>({...previous,status:'ready'}));
     renewal=window.setTimeout(refresh,Math.max(0,freshUntil.current-Date.now()));
     return;
    }
    const result=await response.json();
    if (!active) return;
    const terms=Array.isArray(result.terms)?result.terms:[];
    if (!terms.length) throw new Error('No terms available');
    failures=0;
    freshUntil.current=Date.now()+FEATURED_TERM_RECHECK;
    renewal=window.setTimeout(refresh,FEATURED_TERM_RECHECK);
    const signature=JSON.stringify(terms);
    setSnapshot(previous=>previous.signature===signature
     ? {...previous,status:'ready'}
     : {...emptyState,terms,rotation:startFeaturedRotation(terms),signature,status:'ready'});
   } catch {
    if (!active) return;
    if (++failures<=2) retry=window.setTimeout(refresh,1500*failures);
    else {freshUntil.current=0; setSnapshot({...emptyState,status:'unavailable'});}
   } finally {window.clearTimeout(deadline);inflight=undefined;}
  }
  // On a resumed tab, stop showing old terms until Auth confirms the session again.
  setSnapshot(previous=>({...previous,status:'loading'}));
  void refresh();
  return () => {active=false;window.clearTimeout(retry);window.clearTimeout(renewal);inflight?.abort();};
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
 const [sample,setSample]=useState(null);
 const {visible,reduced}=usePreviewConditions();
 const entitled = member.authenticated===true && member.footerPath==='/institute' &&
  member.footerPreviewLinks?.some(link=>link.href==='/institute/medical-terminology');
 // The account page has already gated this component. The endpoint checks the
 // owner again, so the request can run alongside the member bootstrap.
 const canRequest=member.status==='loading' || Boolean(entitled);
 const [snapshot,setSnapshot]=useFeaturedDictionary(canRequest,visible);
 const loading=canRequest && (!entitled || snapshot.status==='loading');
 const ready=visible && Boolean(entitled) && snapshot.status==='ready';
 const term=ready ? snapshot.terms[snapshot.rotation.current] : undefined;
 const previousTerm=ready && !reduced ? snapshot.terms[snapshot.previousIndex] : undefined;
 const canAdvance=ready && snapshot.terms.length>1;
 const advance = () => setSnapshot(advancePreview);
 useTermTimer(sample,canAdvance && visible && !reduced,setSnapshot);

 if (member.status==='guest' || (member.status==='ready' && !entitled) || snapshot.status==='denied') return null;
 return <section className="workspace-terminology" aria-labelledby="workspace-terminology-heading">
  <div className="workspace-terminology__intro">
   <h2 id="workspace-terminology-heading">Medical Terminology</h2>
   <p>Explore medical terms and their definitions.</p>
  </div>
  <figure ref={setSample} className="workspace-terminology__sample" aria-hidden={term ? undefined : true} data-loading={loading || undefined}>
   <div className="workspace-terminology__sample-top">
    {term && <p className="workspace-terminology__kicker">
     <Link className="workspace-terminology__term-link" href={dictionaryPath+'?q='+encodeURIComponent(term.title)}
      prefetch={false} aria-label={'A medical term: '+term.title+'. Open in Medical Terminology'}>Medical term</Link>
    </p>}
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
  <Link className="workspace-terminology__action" href={dictionaryPath} prefetch={false}>Open glossary</Link>
 </section>;
}

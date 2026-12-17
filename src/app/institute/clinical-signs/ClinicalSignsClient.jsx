'use client';
import {useEffect,useRef} from 'react';

export default function ClinicalSignsClient({motion,children}) {
 const root=useRef(null);
 useEffect(()=>{
  if(!motion)return;
  let active=true,dispose;
  import('./public-study/study.mjs').then(m=>{
   if(active&&root.current)dispose=m.initMotionStudy(root.current);
  }).catch(()=>{
   if(active&&root.current)root.current.dataset.interactiveState='unavailable';
  });
  return ()=>{active=false;dispose?.();};
 },[motion]);
 return <section ref={root} className="clinical-study" data-clinical-release="directory-v02" aria-label="Clinical Signs educational examples">{children}</section>;
}

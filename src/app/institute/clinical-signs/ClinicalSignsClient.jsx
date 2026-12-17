'use client';
import {useEffect,useRef} from 'react';

export default function ClinicalSignsClient({motion,children}) {
 const root=useRef(null);
 useEffect(()=>{
  let active=true,dispose;
  const work=motion?import('./public-study/study.mjs'):import('./public-study/directory.mjs');
  work.then(m=>{
   if(active&&root.current)dispose=motion?m.initMotionStudy(root.current):m.initDirectory(root.current);
  }).catch(()=>{
   if(active&&root.current)root.current.dataset.interactiveState='unavailable';
  });
  return ()=>{active=false;dispose?.();};
 },[motion]);
 return <section ref={root} className="clinical-study" data-clinical-release="directory-v02" aria-label="Clinical Signs educational examples">{children}</section>;
}

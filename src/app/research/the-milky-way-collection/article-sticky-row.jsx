"use client";

import {useEffect,useRef} from "react";

// Keep a single shared action row and its existing reading-column slot. Native
// sticky may release at the article grid boundary (and on some Safari scroll
// containers sooner); the pinned row is scoped from this slot to Related Research.
export default function ArticleStickyRow({title,children}){
  const marker=useRef(null),slot=useRef(null),row=useRef(null);
  useEffect(()=>{
    const anchor=slot.current,bar=row.current,sentinel=marker.current;
    if(!anchor||!bar||!sentinel)return;
    const nav=document.querySelector(".nas-navbar");
    const end=document.getElementById("related-research")??anchor.closest("article");
    let request=null,last="";
    const measure=()=>{
      if(request!==null)cancelAnimationFrame(request);
      request=null;
      const rect=anchor.getBoundingClientRect();
      const offset=Math.max(0,Math.ceil(nav?.getBoundingClientRect().bottom??60));
      const height=bar.offsetHeight;
      const endBottom=end?.getBoundingClientRect().bottom??Infinity;
      const pinned=sentinel.getBoundingClientRect().top<=offset&&endBottom>offset;
      const top=Math.min(offset,endBottom-height);
      const next=pinned?[Math.round(rect.left),Math.round(rect.width),top,height].join("|"):"";
      if(next===last)return;
      last=next;
      anchor.toggleAttribute("data-pinned",pinned);
      if(pinned){
        anchor.style.setProperty("--mw-action-height",height+"px");
        bar.style.setProperty("--mw-action-left",rect.left+"px");
        bar.style.setProperty("--mw-action-width",rect.width+"px");
        bar.style.setProperty("--mw-action-top",top+"px");
      }
    };
    const schedule=()=>{if(request===null)request=requestAnimationFrame(measure)};
    const resize=new ResizeObserver(schedule);
    [anchor,bar,nav,end].filter(Boolean).forEach(node=>resize.observe(node));
    const navChange=new MutationObserver(schedule);
    if(nav)navChange.observe(nav,{attributes:true,attributeFilter:["class"]});
    // WebKit can suspend frame callbacks for an occluded window while it
    // still dispatches real document scrolling. Keep the row in sync.
    window.addEventListener("scroll",measure,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    anchor.setAttribute("data-hydrated","");
    measure();
    return ()=>{
      resize.disconnect();navChange.disconnect();
      window.removeEventListener("scroll",measure);window.removeEventListener("resize",schedule);
      if(request!==null)cancelAnimationFrame(request);
    };
  },[]);
  return <><div ref={marker} className="mw-action-marker" aria-hidden="true"/><div className="mw-action-slot" ref={slot}>
    <div ref={row} className="publication-toolbar-after-artwork mw-sticky" data-toolbar-placement="after-lead-visual" role="region" aria-label="Article toolbar">
      <span className="mw-sticky-title">{title}</span>
      {children}
    </div>
  </div></>;
}

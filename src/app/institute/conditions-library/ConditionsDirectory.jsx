'use client';

import Link from 'next/link';
import Image from 'next/image';
import {useEffect,useId,useRef,useState} from 'react';
import CatalogMenus from '@/components/CatalogMenus';
import CatalogLayoutSwitcher from '@/components/CatalogLayoutSwitcher';
import '@/components/research/publication-artwork.css';
import {conditionHref} from './catalog.mjs';
import {categories,signNames,orderOptions,readFilters,resultsFor} from './filters.mjs';
import {conditionCover} from './artwork.mjs';
import './directory.css';

const prefs='nas-conditions-layout-v1';
const defaults=readFilters();

export default function ConditionsDirectory({initial}) {
  const [state,setState]=useState(initial);
  const input=useRef(null);
  const tabs=useRef(null);
  const id=useId();
  const {q,category,sign,sort,view}=state;
  const results=resultsFor(state);
  const burn=!category&&!sign&&q.trim().toLowerCase()==='thermal burn';
  useEffect(()=>{
    function restore(){
      const params=Object.fromEntries(new URLSearchParams(location.search));
      try {
        const saved=JSON.parse(sessionStorage.getItem(prefs));
        params.view??=saved?.view;
        params.sort??=saved?.sort;
      } catch {}
      setState(readFilters(params));
    }
    restore();
    window.addEventListener('popstate',restore);
    return ()=>window.removeEventListener('popstate',restore);
  },[]);
  useEffect(()=>{
    // Restore the selected category within the horizontal rail without scrolling the page.
    const row=tabs.current;
    const selected=row?.querySelector('[aria-pressed="true"]');
    if (!selected || row.scrollWidth<=row.clientWidth) return;
    const item=selected.getBoundingClientRect();
    const viewport=row.getBoundingClientRect();
    if (item.left<viewport.left || item.right>viewport.right) {
      row.scrollLeft += item.left-viewport.left-(viewport.width-item.width)/2;
    }
  },[category]);
  function change(values) {
    const next=readFilters({...state,...values});
    setState(next);
    const url=new URL(location.href);
    for(const key of Object.keys(next)){
      if (defaults[key]===next[key]) url.searchParams.delete(key);
      else url.searchParams.set(key,next[key]);
    }
    history.replaceState(null,'',url.pathname+url.search+url.hash);
    try {sessionStorage.setItem(prefs,JSON.stringify({view:next.view,sort:next.sort}));} catch {}
  }
  function reset(){change({q:'',sign:'',category:''});input.current?.focus();}
  return <section className="research-library condition-directory" aria-label="Browse conditions">
    <div ref={tabs} className="research-tabs" role="group" aria-label="Condition categories">
      {['',...categories].map(value=><button type="button" key={value} className={category===value?'is-active':''}
        onClick={()=>change({category:value})} aria-pressed={category===value}>{value||'All'}</button>)}
    </div>
    <div className="research-toolbar research-toolbar--minimal">
      <CatalogMenus filterLabel="Associated clinical sign" allLabel="All clinical signs" filterOptions={signNames}
        filter={sign||'All clinical signs'} onFilter={value=>change({sign:value})}
        sort={sort} sortOptions={orderOptions} onSort={value=>change({sort:value})}/>
      <form role="search" aria-label="Search conditions" className="research-search" onSubmit={e=>e.preventDefault()}>
        <label className="sr-only" htmlFor={id}>Search conditions</label><span aria-hidden="true">⌕</span>
        <input id={id} type="search" name="q" maxLength={100} ref={input} value={q} placeholder="Search"
          autoComplete="off" aria-controls={id+'-results'} onChange={e=>change({q:e.target.value})}
          onKeyDown={e=>{if(e.key==='Escape'&&q&&!e.nativeEvent.isComposing){e.preventDefault();change({q:''});}}}/>
        {q&&<button type="button" aria-label="Clear search" onClick={()=>{change({q:''});input.current?.focus()}}>Clear</button>}
      </form>
      <CatalogLayoutSwitcher label="Conditions layout" view={view} onChange={value=>change({view:value})}/>
    </div>
    <div className="condition-directory__status">
      <span role="status">{burn?'From the Learning Library':results.length+' '+(results.length===1?'condition':'conditions')}{sign?' · '+sign:''}</span>
      {(category||sign||q)&&<button type="button" onClick={reset}>Clear all</button>}
    </div>
    <div id={id+'-results'}>
      {results.length>0?<ul className="condition-directory__cards" data-layout={view}>
        {results.map((item,index)=>{
          const src=conditionCover(item.slug);
          return <li key={item.slug}>
            <Link href={conditionHref(item.slug)} className="condition-directory__card" prefetch={false}>
              {src&&<div className="nas-conditions__art"><Image src={src} alt="" width={1200} height={800}
                unoptimized loading={index<3?'eager':'lazy'}/></div>}
              <div><span>{item.category}</span><h2>{item.name}</h2><p>{item.summary}</p></div>
            </Link>
          </li>;
        })}
      </ul>:burn?<article><h2>Thermal burn</h2>
        <p>Heat can injure tissue. A person can also pull away before an injury occurs, so the movement alone cannot establish a burn.</p>
        <Link href="/learn/withdrawal-reflex#detection">Study heat detection in The Withdrawal Reflex</Link>
      </article>:<div className="condition-directory__empty"><h2>No matching conditions</h2>
        <p>Try a different search or clear the filters.</p><button type="button" onClick={reset}>Reset search and filters</button>
      </div>}
    </div>
  </section>;
}

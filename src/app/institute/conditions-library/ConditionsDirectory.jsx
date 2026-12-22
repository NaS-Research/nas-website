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
const filterGroups=[
  {key:'category',label:'Condition category',all:'All categories',options:categories},
  {key:'sign',label:'Associated clinical sign',all:'All clinical signs',options:signNames},
];

export default function ConditionsDirectory({initial}) {
  const [state,setState]=useState(initial);
  const input=useRef(null);
  const id=useId();
  const {q,category,sign,sort,view}=state;
  const results=resultsFor(state);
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
    <div className="research-toolbar research-toolbar--minimal">
      <CatalogMenus filterActive={Boolean(category||sign)} filterPanel={
        <div className="catalog-popover">
          {filterGroups.map(({key,label,all,options})=>(
            <fieldset key={key}>
              <legend>{label}</legend>
              {['',...options].map(value=>(
                <label key={value}>
                  <input type="radio" name={id+'-'+key} checked={state[key]===value}
                    onChange={()=>change({[key]:value})}/>
                  {value||all}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      } sort={sort} sortOptions={orderOptions} onSort={value=>change({sort:value})}/>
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
      <span role="status">{results.length+' '+(results.length===1?'condition':'conditions')}{category&&' · '+category}{sign&&' · '+sign}</span>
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
      </ul>:<div className="condition-directory__empty"><h2>No matching conditions</h2>
        <p>Try a different search or clear the filters.</p><button type="button" onClick={reset}>Reset search and filters</button>
      </div>}
    </div>
  </section>;
}

'use client';

import {useEffect,useId,useState} from 'react';
import {useCatalogMenuDismiss} from '@/components/CatalogMenus';
import s from './queue.module.css';

const names={model:'3D Models',term:'Medical Terminology',sign:'Clinical Signs',condition:'Conditions',drug:'Drug Library',module:'Learning Library'};
const kinds={condition:'Condition',sign:'Clinical sign',symptom:'Symptom',term:'Medical term',module:'Module',model:'Model',drug:'Medication'};
const normalize=value=>value.normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const section=item=>item.kind==='symptom'?'sign':item.kind;

function EntryFilter({group,label,value,options,onChange}) {
  const id=useId();

  function handleKey(event) {
    if(event.isComposing)return;
    const menu=event.currentTarget;
    const trigger=menu.querySelector('summary');
    if(event.target===trigger && ['ArrowDown','ArrowUp'].includes(event.key)){
      event.preventDefault();
      menu.open=true;
      (menu.querySelector('input:checked')??menu.querySelector('input'))?.focus();
    }
    if(event.key==='Enter' && event.target.type==='radio'){
      event.preventDefault();
      onChange(event.target.value);
      menu.open=false;
      trigger.focus();
    }
  }

  return <details name={group} className={'catalog-menu '+s.filter} onKeyDown={handleKey}>
    <summary>
      <span className="sr-only">{label}: </span>
      <span>{options.find(([key])=>key===value)?.[1] ?? options[0][1]}</span>
      <svg className="catalog-menu-chevron" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5"/></svg>
    </summary>
    <fieldset className="catalog-popover">
      <legend>{label}</legend>
      {options.map(([key,text])=><label key={key}>
        <input type="radio" name={id} value={key} checked={value===key} onChange={()=>onChange(key)}/>
        {text}
      </label>)}
    </fieldset>
  </details>;
}

function Group({title,items,searching}){
  const [limit,show]=useState(10);
  if(!items.length)return null;
  return <details className={s.group} open={searching||undefined}>
    <summary>{title}<span>{items.length}</span></summary>
    <ul className={s.rows}>{items.slice(0,limit).map(item=><li key={item.key}>
      <div><h3>{item.href?<a href={item.href}>{item.name}</a>:item.name}</h3>
        <small>{kinds[item.kind]} · {item.status}</small></div>
      <div>{item.detail&&<p>{item.detail}</p>}
        {item.uses.length>0&&<><small>Referenced by · {item.uses.length}</small>
          {item.uses.map(use=><a key={use.href} href={use.href}>{use.name}</a>)}</>}
      </div>
    </li>)}</ul>
    {items.length>limit&&<button className={s.text} onClick={()=>show(limit+20)}>Show more ({items.length-limit})</button>}
  </details>;
}

export default function LibraryWork({refreshActivity}){
  const [result,setResult]=useState(null);
  const [query,search]=useState('');
  const [kind,choose]=useState('');
  const [status,select]=useState('');
  const [refreshing,setRefreshing]=useState(true);
  const [refreshFailed,setRefreshFailed]=useState(false);
  const [revision,refresh]=useState(0);
  const filterGroup=useId();
  const tools=useCatalogMenuDismiss();
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    let pending=false;
    async function load(){
      if(pending)return;
      pending=true;
      setRefreshing(true);
      setRefreshFailed(false);
      try{
        const response=await fetch('/api/admin/clinical-entries',{cache:'no-store',credentials:'same-origin',signal});
        if(!response.ok){
          // Denied sessions must not retain the last authorized records.
          if([401,403,404].includes(response.status) && !signal.aborted) setResult({failed:true});
          throw Error();
        }
        const data=await response.json();
        if(!signal.aborted)setResult(data);
      }catch{
        if(!signal.aborted){
          setResult(previous=>previous??{failed:true});
          setRefreshFailed(true);
        }
      }finally{
        pending=false;
        if(!signal.aborted)setRefreshing(false);
      }
    }
    load();
    const timer=setInterval(load,300000);
    return ()=>{controller.abort();clearInterval(timer);};
  },[revision]);
  const rows=[...(result?.rows??[]),...(result?.updates??[])];
  const complete=result?.verified&&result?.drugAudit;
  const unique=field=>[...new Set(rows.map(item=>item[field]))].sort();
  const words=normalize(query).split(' ');
  const active=Boolean(kind||query||status);
  const filtered=rows.filter(item=>{
    if((kind && kind!==item.kind)||(status && status!==item.status))return false;
    const text=normalize([item.name,item.key,kinds[item.kind],item.status,item.detail,...item.uses.map(source=>source.name)].join(' '));
    return words.every(word=>text.includes(word));
  });
  return <section id="library" className={s.library} aria-labelledby="work-title">
    <div className={s.heading}><h2 id="work-title">Library work</h2>
      <div className={s.refreshTools}>
        {result?.verified&&<a className={s.text} href="/account/admin/medical-terminology">Review dictionary</a>}
        <span className={s.refreshStatus} role="status">{refreshing && result ? 'Refreshing library…' : ''}</span>
        <button type="button" className={s.refresh} disabled={refreshing} onClick={()=>{
          setRefreshing(true);
          if(result?.failed) refreshActivity(); else refresh(n=>n+1);
        }}>Refresh</button>
      </div>
    </div>
    <div aria-busy={refreshing}>
    {refreshFailed&&!result?.failed&&<p className={s.note} role="alert">Couldn’t refresh. The last loaded records are still shown.</p>}
    {!result?<div className={s.libraryPlaceholder} role="status">
      <span>Loading library…</span><div aria-hidden="true"/><div aria-hidden="true"/>
    </div>:result.failed?
      <p role="alert">Couldn’t load the library records. Refresh to try again.</p>:<>
      {Boolean(rows.length||active)&&<div className={s.tools} ref={tools}>
        <label className={s.search}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <input aria-label="Search entries or referring pages" placeholder="Search entries or referring pages" type="search"
            maxLength={100} value={query} onChange={e=>search(e.target.value)}/>
        </label>
        <div className={s.filters}>
          <EntryFilter group={filterGroup} label="Entry type" value={kind}
            options={ [['','All types'],...unique('kind').map(key=>[key,kinds[key]])] } onChange={choose}/>
          <EntryFilter group={filterGroup} label="Entry status" value={status}
            options={ [['','All statuses'],...unique('status').map(key=>[key,key])] } onChange={select}/>
        </div>
      </div>}
      {!result.verified&&<p className={s.note}>Dictionary unavailable. Refresh to check medical terms.</p>}
      {!result.drugAudit&&<p className={s.note}>Drug Library review flags unavailable.</p>}
      <div className={s.count}><span role="status">{filtered.length} {filtered.length===1?'item':'items'} · {filtered.filter(item=>!item.href).length} pending references</span>
        {active&&<button type="button" className={s.text} onClick={()=>{search('');choose('');select('');}}>Clear filters</button>}</div>
      {filtered.length?Object.entries(names).map(([key,name])=><Group key={key+String(active)}
        title={name} searching={active} items={filtered.filter(item=>section(item)===key)}/>):<p>{rows.length?'No entries match these filters.':complete?'All caught up.':'No pending items in the available records.'}</p>}
    </>}
    </div>
  </section>;
}

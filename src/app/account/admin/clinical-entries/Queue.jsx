'use client';

import {useEffect,useState} from 'react';
import s from './queue.module.css';

const names={model:'3D Models',term:'Medical Terminology',sign:'Clinical Signs',condition:'Conditions',drug:'Drug Library',module:'Learning Library'};
const kinds={condition:'Condition',sign:'Clinical sign',symptom:'Symptom',term:'Medical term',module:'Module',model:'Model',drug:'Medication'};
const normalize=value=>value.normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const section=item=>item.kind==='symptom'?'sign':item.kind;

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
  const [revision,refresh]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    async function load(){
      try{
        const response=await fetch('/api/admin/clinical-entries',{cache:'no-store',credentials:'same-origin',signal});
        if(!response.ok)throw Error();
        const data=await response.json();
        if(!signal.aborted)setResult(data);
      }catch{if(!signal.aborted)setResult({failed:true});}
    }
    setResult(null);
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
      <button className={s.text} onClick={()=>{refresh(n=>n+1);if(result?.failed)refreshActivity();}}>Refresh</button></div>
    {!result?<p role="status">Checking the libraries…</p>:result.failed?
      <p role="alert">Couldn’t load the library records. Refresh to try again.</p>:<>
      {Boolean(rows.length||active)&&<div className={s.tools}>
        <input aria-label="Search entries or referring pages" placeholder="Search entries or referring pages" type="search"
          maxLength={100} value={query} onChange={e=>search(e.target.value)}/>
        <select aria-label="Entry type" value={kind} onChange={e=>choose(e.target.value)}>
          <option value="">All types</option>{unique('kind').map(k=><option key={k} value={k}>{kinds[k]}</option>)}
        </select>
        <select aria-label="Entry status" value={status} onChange={e=>select(e.target.value)}>
          <option value="">All statuses</option>{unique('status').map(k=><option key={k}>{k}</option>)}
        </select>
      </div>}
      {!result.verified&&<p className={s.note}>Dictionary unavailable. Refresh to check medical terms.</p>}
      {!result.drugAudit&&<p className={s.note}>Drug Library review flags unavailable.</p>}
      <div className={s.count}><span role="status">{filtered.length} {filtered.length===1?'item':'items'} · {filtered.filter(item=>!item.href).length} pending references</span>
        {active&&<button className={s.text} onClick={()=>{search('');choose('');select('');}}>Clear filters</button>}</div>
      {filtered.length?Object.entries(names).map(([key,name])=><Group key={key+String(active)}
        title={name} searching={active} items={filtered.filter(item=>section(item)===key)}/>):<p>{rows.length?'No entries match these filters.':complete?'All caught up.':'No pending items in the available records.'}</p>}
    </>}
  </section>;
}

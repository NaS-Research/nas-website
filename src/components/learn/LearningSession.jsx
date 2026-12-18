"use client";
import {createContext, useContext, useEffect, useRef, useState} from 'react';

const endpoint='/api/member/learning';
const Context=createContext(null);
export const useLearningSession=()=>useContext(Context);
export async function fetchLearning(module,signal) {
  const res=await fetch(endpoint+(module?'?module='+encodeURIComponent(module):''),{cache:'no-store',signal});
  if(!res.ok) throw Error('Unavailable');
  return res.json();
}
export async function sendLearning(body) {
  const res=await fetch(endpoint,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!res.ok) throw Error([401,409].includes(res.status)?'changed':'offline');
  return res.json();
}

// The queue is tied to one verified identity and revision. Never overwrite a newer device.
function openSession(module,userId,row,notify) {
  let revision=row?.revision||0, raw=JSON.stringify(row?.state??null), pending=null, busy=false, paused=false;
  async function flush(){
    if(busy || paused || !pending) return;
    busy=true;
    notify('saving');
    while(pending){
      const sent=pending;
      try{
        const result=await sendLearning({module,userId,revision,state:JSON.parse(sent)});
        revision=result.revision;
        if(pending===sent) pending=null;
      }catch(error){
        paused=true;
        notify(error.message==='changed'?'changed':'offline');
        break;
      }
    }
    busy=false;
    if(!paused) notify('saved');
  }
  let opened=false;
  return {
    read:()=>raw,
    write(state){
      const next=JSON.stringify(state);
      const touch=!opened && !!location.hash && !['#review','#overview'].includes(location.hash);
      opened=true;
      if(next===raw && !touch) return;
      raw=next;
      if(!revision && !busy && !state.saved && state.last==null && !state.latest) return;
      pending=next;
      flush();
    },
    retry(){paused=false;flush();},
    dirty:()=>!!pending,
    async check(){
      if(pending) return;
      const fresh=await fetchLearning(module);
      if(fresh.userId!==userId) return location.reload();
      if(!pending && (fresh.rows[0]?.revision||0)>revision) location.reload();
    }
  };
}

export function resumeAtQuiz(root) {
  const url=new URL(location.href);
  if(url.searchParams.get('resume')!=='quiz') return;
  const target=root?.querySelector('#quiz') || [...(root?.querySelectorAll('[data-question]')||[])].find(form=>!form.querySelector('.rs-feedback'));
  if(!target) return;
  url.searchParams.delete('resume');
  history.replaceState(history.state,'',url);
  target.tabIndex=-1;
  target.style.scrollMarginTop='6rem';
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
}

export default function LearningSession({module,children}){
  const [session,setSession]=useState(null);
  const [status,setStatus]=useState('loading');
  const region=useRef(null);
  useEffect(()=>{
    const controller=new AbortController();
    let account;
    fetchLearning(module,controller.signal).then(({userId,rows})=>{
      if(controller.signal.aborted) return;
      account=openSession(module,userId,rows[0],setStatus);
      setSession(account);
      setStatus('ready');
    }).catch(()=>{if(!controller.signal.aborted)setStatus('failed');});
    function refresh(){account?.check().catch(()=>{});}
    function leave(event){if(account?.dirty()){event.preventDefault();event.returnValue=true;}}
    window.addEventListener('focus',refresh);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('beforeunload',leave);
    return ()=>{
      controller.abort();
      window.removeEventListener('focus',refresh);
      window.removeEventListener('pageshow',refresh);
      window.removeEventListener('beforeunload',leave);
    };
  },[module]);
  useEffect(()=>{
    if(!session) return;
    const id=requestAnimationFrame(()=>requestAnimationFrame(()=>resumeAtQuiz(region.current)));
    return ()=>cancelAnimationFrame(id);
  },[session]);
  const reload=()=>location.reload();
  if(!session) return <div className="nas-shell" style={{paddingBlock:'9rem'}} role="status">
    {status==='failed'?<>Couldn’t load your progress. <button onClick={reload}>Try again</button></>:'Loading your lesson…'}
  </div>;
  return <Context.Provider value={session}>
    {(status==='offline'||status==='changed') && <div role="alert" style={{position:'sticky',top:'5rem',zIndex:30,background:'#211c16',padding:'1rem',textAlign:'center'}}>
      {status==='offline'?<>Progress hasn’t synced. <button onClick={session.retry}>Retry</button></>:
      <>This account or lesson changed elsewhere. Your latest edits haven’t synced. <button onClick={reload}>Load account progress</button></>}
    </div>}
    <div ref={region}>{children}</div>
  </Context.Provider>;
}

export function useLearningRows(){
  const [data,setData]=useState(null);
  const [tick,setTick]=useState(0);
  const refresh=()=>setTick(x=>x+1);
  useEffect(()=>{
    const request=new AbortController();
    fetchLearning(null,request.signal).then(next=>{
      if(!request.signal.aborted)setData(next);
    }).catch(()=>{if(!request.signal.aborted)setData({error:true,rows:[]});});
    window.addEventListener('focus',refresh);
    window.addEventListener('pageshow',refresh);
    return ()=>{request.abort();window.removeEventListener('focus',refresh);window.removeEventListener('pageshow',refresh);};
  },[tick]);
  return [data,refresh];
}

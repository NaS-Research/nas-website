'use client';
import {useEffect,useRef,useState} from 'react';
import styles from './active-comet.module.css';
import {mountActiveComet} from '@/lib/anatomy-studio/active-comet-renderer.mjs';

export default function ActiveCometViewport({model,command,autoRotate,motionSpeed,heldRotation,reducedMotion,fallbackPoster,onError,onContextLost,onViewState}){
 const host=useRef(null),engine=useRef(null);
 const callbacks=useRef(null);
 callbacks.current={onError,onContextLost,onViewState};
 const [mode,setMode]=useState('telescope');
 const [status,setStatus]=useState('loading');
 useEffect(()=>{
  if(!host.current)return;
  try {
   setStatus('loading');
   engine.current=mountActiveComet(host.current,model,{
    onStatus:setStatus,onContextLost:()=>callbacks.current.onContextLost(),
    onView:view=>callbacks.current.onViewState?.(view),
   });
  }catch(error) {
   if(process.env.NODE_ENV!=='production')console.error('Active Comet setup',error);
   callbacks.current.onError('Interactive graphics are unavailable in this browser.');
  }
  return ()=>{engine.current?.dispose();engine.current=null;};
 },[model]);
 useEffect(()=>{engine.current?.setMode(mode);},[mode]);
 useEffect(()=>{engine.current?.motion(autoRotate&&!reducedMotion,heldRotation&&!reducedMotion,motionSpeed);},[autoRotate,heldRotation,reducedMotion,motionSpeed,model]);
 useEffect(()=>{if(command)engine.current?.command(command.type);},[command]);
 const waiting=mode==='telescope'&&status!=='ready';
 return <div className={styles.viewer} data-active-comet-view={mode} data-active-comet-status={status}>
  <div className={styles.viewport} ref={host}/>
  <div className={styles.modes} role="group" aria-label="Comet views">
   <button type="button" aria-pressed={mode==='telescope'} onClick={()=>setMode('telescope')}>Telescope View</button>
   <button type="button" aria-pressed={mode==='nucleus'} onClick={()=>setMode('nucleus')}>Nucleus</button>
  </div>
  <span className={styles.badge}>Illustration</span>
  {waiting&&<div className={styles.status} role="status">
   {status==='volume-unavailable'&&fallbackPoster&&<img src={fallbackPoster} alt="Still illustration of an active comet"/>}
   <span>{status==='volume-unavailable'?'Still preview. The 3D tails did not load. The Nucleus view is still interactive.':'Loading the 3D coma and tails…'}</span>
  </div>}
  <span className={styles.srOnly} aria-live="polite">{mode==='telescope'
   ?'Telescope View: a bright coma, curved dust tail and narrower ion tail.'
   :'Nucleus: the rocky, icy core without the coma or tails.'}</span>
 </div>;
}

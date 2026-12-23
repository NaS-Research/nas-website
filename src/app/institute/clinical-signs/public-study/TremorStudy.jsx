'use client';

import {useEffect,useId,useRef,useState} from 'react';
import ClinicalText from '@/components/clinical-library/ClinicalText';
import ContextualText,{contextualParts} from '@/components/clinical-library/ContextualText';
import CaseAssociations from './CaseAssociations';
import styles from './TremorStudy.module.css';

// A one-second illustration of enhanced physiologic tremor. The main frequency
// is 8 Hz with a small cyclic variation in excursion. No patient measurements.
function displacement(seconds) {
  const phase=seconds*2*Math.PI;
  return Math.sin(8*phase)*(.91+.09*Math.cos(phase));
}
const curve=Array.from({length:401},(_,n)=>
  (n?'L':'M')+n+' '+(26+19*displacement(n/400)).toFixed(2)).join(' ');

function Hand({media}) {
  const [active,setActive]=useState(true);
  const [playing,setPlaying]=useState(false);
  const [slow,setSlow]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [failed,setFailed]=useState(false);
  const radios=useId();
  const image=useRef(null),dot=useRef(null),time=useRef(0);
  useEffect(()=>{
    const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setPlaying(!pref.matches);
    change();pref.addEventListener('change',change);
    return ()=>pref.removeEventListener('change',change);
  },[]);
  useEffect(()=>{
    const atlas=new Image();let current=true;
    atlas.onload=()=>{if(current)setLoaded(true)};
    atlas.onerror=()=>{if(current)setFailed(true)};
    atlas.src=media.poses;
    return ()=>{current=false};
  },[media.poses]);
  useEffect(()=>{
    let id,previous=null;
    function show(t) {
      const value=active?displacement(t):0;
      const i=12+Math.round(12*value);
      image.current.style.backgroundPosition=(i%5)*25+'% '+Math.floor(i/5)*25+'%';
      dot.current.setAttribute('cx',String(400*t));
      dot.current.setAttribute('cy',String(26+19*value));
    }
    function tick(now){
      if(previous!==null) time.current=(time.current+(now-previous)*(slow ? .00025 : .001))%1;
      previous=now;
      show(time.current);
      id=requestAnimationFrame(tick);
    }
    show(time.current);
    if(active && loaded && playing)id=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(id);
  },[active,loaded,playing,slow]);
  return <div className={styles.panel}>
    <div className={styles.view} role="img" aria-label={active?
      'A right hand held out with fine rhythmic movement at the wrist. The wrist stays nearly level as the fingertips move up and down.':
      'The same outstretched right hand held still.'} style={{backgroundImage:'url('+media.cover+')'}}>
      <div ref={image} className={styles.frames} data-ready={loaded} style={{backgroundImage:loaded?'url('+media.poses+')':undefined}}/>
      <div className={styles.reference} aria-hidden="true"/>
    </div>
    <div className={styles.controls}>
      <fieldset className="hives-toggle" data-selected={active?1:0}>
        <legend className="sr">Hand movement</legend>
        {['Steady','Tremor'].map((label,i)=><label key={label}>
          <input type="radio" name={radios} checked={active===Boolean(i)} onChange={()=>setActive(Boolean(i))}/><span>{label}</span>
        </label>)}
      </fieldset>
      {!failed && <div className={styles.speed}>
        <button type="button" disabled={!active || !loaded} aria-pressed={slow} aria-label="Quarter speed" onClick={()=>setSlow(s=>!s)}>¼×</button>
        <button className={styles.play} type="button" disabled={!active || !loaded} onClick={()=>setPlaying(p=>!p)}>
          {playing&&active?'Pause':'Play'}
        </button>
      </div>}
    </div>
    <div className={styles.trace}>
      <div><span>Fingertip movement</span><span>1 second</span></div>
      <svg viewBox="-5 -1 410 55" role="img" aria-label={active?'Eight small up-and-down cycles in one second, enlarged for clarity.':'A flat line shows the steady comparison.'}>
        <path d="M0 26H400" stroke="#ffffff35" strokeDasharray="3 4"/>
        <path d={active?curve:'M0 26L400 26'} stroke="#edc88e" strokeWidth="1.9" fill="none"/>
        <circle cx="0" cy="26" r="4" fill="#ffedcb" stroke="#241e18" ref={dot}/>
      </svg>
      <p>{failed?'Movement could not load. The trace shows the comparison.':active?'Illustrative rhythm. Movement is enlarged for visibility.':'The steady view is a simplified comparison.'}</p>
    </div>
  </div>;
}

export default function TremorStudy({example,backHref}) {
  const sources=[...example.sources,...example.medicationTriggers.items.map(item=>item.source)];
  return <article className="study-frame hives-case" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header className="hives-intro"><h1>{example.title}</h1><p className="lede"><ClinicalText text={example.definition} passage="tremor-intro"/></p></header>
    <div className="hives-grid">
      <Hand media={example.media}/>
      <section className="hives-notes">
        <h2>What to look for</h2><p>{example.whatToNotice}</p>
        <h3>What can bring it out?</h3><p><ContextualText parts={contextualParts(example.context,'sign:'+example.id+':context')}/></p><p>{example.distinction}</p>
      </section>
    </div>
    <CaseAssociations associatedConditions={example.associatedConditions} medicationTriggers={example.medicationTriggers}/>
    <details className="hives-references"><summary>Clinical sources</summary>
      <p>This educational example illustrates one movement pattern. It cannot diagnose a cause.</p>
      <ul>{sources.map(({label,href})=><li key={href}><a className="hives-source" href={href} rel="noreferrer">{label}</a></li>)}</ul>
    </details>
  </article>;
}

'use client';

import {useEffect,useId,useRef,useState} from 'react';
import tracks from './posture-tracks.json';
import ClinicalText from '@/components/clinical-library/ClinicalText';
import {contextualParts} from '@/components/clinical-library/ContextualText';
import Link from 'next/link';
import CaseAssociations from './CaseAssociations';

// Coordinates are in the matched v05 detail camera, 1024 × 576.
// Keep the joint markers and source plate in a single coordinate system.
function Guide({spasm}) {
  return <g className="posture-guide">
    {spasm ? <>
      <path d="M384 105H491L576 166"/><circle cx="576" cy="166" r="6"/>
      <text x="228" y="89">Wrist<tspan x="228" dy="31">bends</tspan></text>
      <path d="M371 288H399L466 343"/><circle cx="466" cy="343" r="6"/>
      <text x="228" y="252">Knuckles<tspan x="228" dy="31">bend</tspan></text>
      <path d="M387 456H426L479 426"/><circle cx="479" cy="426" r="6"/>
      <text x="228" y="442">Fingers<tspan x="228" dy="31">straight</tspan></text>
      <path d="M656 481H615L554 399"/><circle cx="554" cy="399" r="6"/>
      <text x="669" y="468">Thumb<tspan x="669" dy="31">draws in</tspan></text>
    </> : <>
      <path d="M658 54L621 91L610 156"/><circle cx="610" cy="156" r="6"/>
      <text x="672" y="64">Wrist in line</text>
      <path d="M324 422H366L430 330"/><circle cx="430" cy="330" r="6"/>
      <text x="228" y="468">Thumb apart</text>
      <path d="M767 350H816L924 232"/><circle cx="924" cy="232" r="6"/>
      <text x="600" y="341">Pressure<tspan x="600" dy="31">cuff</tspan></text>
    </>}
  </g>;
}

function Plate({view,spasm,guide}) {
  return <figure className="posture-plate">
    <figcaption>{view.label}</figcaption>
    <svg viewBox="202 0 782 576" role="img" aria-label={view.alt} width="782" height="576">
      <image href={view.asset} width="1024" height="576"/>
      {guide && <Guide spasm={spasm}/>}
    </svg>
  </figure>;
}

// Coordinates are the projections of surface vertices in the approved v05
// camera. Keep these paths and the 640 x 360 film in the same coordinate space.
const marks=[
  {id:'cuff',at:0,off:.92,tx:438,ty:53,anchor:'middle',label:['Arm cuff'],line:'M438 68V99',xy:[445,165]},
  {id:'wrist',at:.82,tx:169,ty:44,anchor:'middle',label:['Wrist bends'],line:'M169 59V83'},
  {id:'knuckle',at:1.25,tx:-144,ty:106,label:['Knuckles','bend'],line:'M-4 127H20'},
  {id:'finger',at:1.74,tx:-144,ty:268,label:['Fingers','straighten'],line:'M-4 251H42'},
  {id:'thumb',at:2.21,tx:232,ty:272,label:['Thumb','draws in'],line:'M218 266H201'},
];
const ease=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)};

function JointMotion({clock,visible,reduced}) {
 const idx=Math.max(0,Math.min(119,Math.floor(clock*30+.0001)));
 return <svg viewBox="0 0 640 360" aria-hidden="true" className="joint-lines" data-index={idx}>
   {visible && marks.map(m=>{
     const enter=reduced ? +(clock>=m.at) : ease((clock-m.at)/.29);
     const exit=m.off ? (reduced?+(clock>m.off):ease((clock-m.off)/.24)):0;
     const visible=enter*(1-exit);
     const [x,y]=m.xy || tracks[idx][m.id];
     if(visible<.001)return null;
     return <g data-track={m.id} key={m.id} opacity={visible}>
       <path d={m.line+'L'+x+' '+y} pathLength="1" strokeDasharray="1" strokeDashoffset={1-enter} />
       <circle cx={x} cy={y} r="7.6" opacity=".16"/>
       <circle cx={x} cy={y} r="4.4" className="point"/>
       <text x={m.tx} y={m.ty} textAnchor={m.anchor || 'start'} transform={'translate(0 '+(6*(1-enter))+')'}>
         {m.label.map((word,k)=><tspan key={word} x={m.tx} dy={k===0?0:29}>{word}</tspan>)}
       </text>
     </g>
   })}
 </svg>;
}

function MotionPlayer({clip,poster,guide,reduced}) {
 const player=useRef(null), shell=useRef(null);
 const [clock,setClock]=useState(0),[state,setState]=useState('paused');
 const [fade,setFade]=useState(false);
 const replayTimer=useRef(0);
 useEffect(()=>{
   const video=player.current;
   let cancelled=false, ticket=0;
   const frames=typeof video.requestVideoFrameCallback==='function';
   const frame=(_,meta)=>{
     if(cancelled)return;
     setClock(meta?.mediaTime ?? video.currentTime);
     if(!video.paused && !video.ended)ticket=frames?video.requestVideoFrameCallback(frame):requestAnimationFrame(frame);
   };
   const cancel=()=>{if(frames)video.cancelVideoFrameCallback(ticket);else cancelAnimationFrame(ticket)};
   function play(){cancel();setState('playing');frame()}
   const sync=()=>setClock(video.currentTime);
   function stop(){cancel();sync();setState(video.ended?'held':'paused')}
   video.addEventListener('playing',play);
   video.addEventListener('pause',stop);
   video.addEventListener('ended',stop);
   video.addEventListener('seeked',sync);
   let observer;
   if(!reduced){
    observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.intersectionRatio>.45)&&!cancelled){
        observer.disconnect();
        if(video.currentTime===0&&!video.ended)video.play().catch(()=>{});
      }
    },{threshold:[.46]});
    observer.observe(shell.current);
   }else video.pause();
   return ()=>{
     cancelled=true;cancel();observer?.disconnect();clearTimeout(replayTimer.current);
     video.removeEventListener('playing',play);video.removeEventListener('pause',stop);
     video.removeEventListener('ended',stop);video.removeEventListener('seeked',sync);
   };
 },[reduced]);
 function toggle(){
   const video=player.current;
   if(fade)return;
   if(!video.paused){video.pause();return}
   if(!video.ended&&clock<3.999){video.play().catch(()=>{});return}
   function start(){
     video.currentTime=0;setClock(0);setState('paused');
     video.play().then(()=>setFade(false)).catch(()=>setFade(false));
   }
   if(reduced){start();return}
   setFade(true);
   replayTimer.current=setTimeout(start,180);
 }
 const caption=state==='playing'?'Pause':state==='held'?'Replay':clock>0?'Resume':'Play';
 return <figure ref={shell} className="guided-demo">
   <div className="guided-scene">
     <div className="guided-camera" data-fade={fade?'yes':'no'}>
       <video ref={player} muted playsInline preload="auto" poster={poster} src={clip}
         width="640" height="360" aria-label="Cuff-induced hand spasm, time compressed" aria-describedby="hand-description"/>
       <JointMotion clock={clock} visible={guide} reduced={reduced}/>
     </div>
   </div>
   <figcaption>
     <button className="guided-play" type="button" onClick={toggle} aria-label={caption+' hand movement'}>
       <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">{state==='playing'?<path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/>:state==='held'?<path d="M3.8 10a8.3 8.3 0 1 1 2 8M3.8 4.5V10h5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>:<path fill="currentColor" d="M6 3.5 20 12 6 20.5z"/>}</svg>
       {caption}
     </button>
     <div className="guide-progress" aria-hidden="true"><i style={{transform:'scaleX('+Math.min(1,clock/4)+')'}}/></div>
     <span>Time compressed</span>
   </figcaption>
 </figure>
}

export default function HandStudy({example,backHref}) {
  const viewGroup=useId();
  const [guide,setGuide]=useState(true);
  const [mode,setMode]=useState('compare');
  const [reduced,setReduced]=useState(true);
  const {views,clip,poster}=example.media;
  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>{setReduced(mq.matches); setMode(mq.matches?'compare':'watch')};
    sync();mq.addEventListener('change',sync);return ()=>mq.removeEventListener('change',sync);
  },[]);

  const sources=[...new Map([...example.sources,...example.medicationTriggers.items.map(item=>item.source)]
    .map(source=>[source.href,source])).values()];

  return <article className="study-frame hives-case hand-study" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header className="hives-intro">
      <h1>{example.title}</h1>
      <p className="lede"><ClinicalText text={example.definition} passage="trousseau-intro"/></p>
    </header>
    <section aria-label="Hand posture comparison">
      <div className="posture-heading">
        <h2>How the hand changes</h2>
        <div className="hand-controls">
          <fieldset className="hives-toggle" data-selected={mode==='watch'?0:1}>
            <legend className="sr">Hand view</legend>
            <label>
              <input type="radio" name={viewGroup} checked={mode==='watch'} onChange={()=>setMode('watch')}/>
              <span>Movement</span>
            </label>
            <label>
              <input type="radio" name={viewGroup} checked={mode==='compare'} onChange={()=>setMode('compare')}/>
              <span>Compare hands</span>
            </label>
          </fieldset>
          <button className="joint-switch" type="button" role="switch" aria-checked={guide}
            onClick={()=>setGuide(v=>!v)}>
            Joint labels<span aria-hidden="true"/>
          </button>
        </div>
      </div>
      {mode==='compare' && <div className="posture-pair">
        {views.map((view,i)=><Plate key={view.asset} view={view} guide={guide} spasm={i===1}/>)}
      </div>}
    </section>
    <div className={mode==='compare'?'below-pair':'hives-grid posture-motion'}>
      {mode==='watch' && <MotionPlayer clip={clip} poster={poster} guide={guide} reduced={reduced}/>}

      <section className="hives-notes" aria-labelledby="hand-look">
        <h2 id="hand-look">What to look for</h2>
        <p id="hand-description">{example.whatToNotice}</p>
        <h3>What else can explain it?</h3>
        <p>{contextualParts(example.context,'sign:'+example.id+':context').map((part,index)=>part.href
          ? <Link key={index} className="contextual-reference" href={part.href} prefetch={false}>{part.text}</Link>
          : <ClinicalText key={index} text={part.text} passage="trousseau-context"/>)}</p>
        <p>{example.distinction}</p>
      </section>
    </div>
    <CaseAssociations associatedConditions={example.associatedConditions} medicationTriggers={example.medicationTriggers}/>
    <details className="hives-references">
      <summary>Clinical sources</summary>
      <p>A clinician interprets this sign alongside examination findings and blood tests. This illustration is for learning.</p>
      <ul>{sources.map(({label,href})=><li key={href}><a className="hives-source" href={href} rel="noreferrer">{label}</a></li>)}</ul>
    </details>
  </article>;
}

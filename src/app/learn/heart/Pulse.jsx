import {useEffect, useRef, useState} from "react";
import {cellPeriod, cellStep, pulseDuration, pulseFrame} from "./pulse.mjs";

// Each red cell advances only a fraction of the distance the wave covers.
// Tiling lets the next beat begin at the exact previous resting position.
const cells = [
  [12,69,12,.94],[39,55,-14,.78],[76,72,-10,1.05],[106,58,18,.92],
  [143,73,-16,.8],[173,56,-8,1.04],[205,69,19,.91]
];
const rest = pulseFrame(0);

export default function Pulse(){
  const [phase,setPhase] = useState("ready");
  const path=useRef(null), fluid=useRef(null), tint=useRef(null), glint=useRef(null), stream=useRef(null);
  const animation=useRef(null), offset=useRef(0);
  const playing=phase==="playing", still=phase==="stretched";

  function draw(ms){
    const {wall,center,strength,drift}=pulseFrame(ms);
    path.current.setAttribute("d",wall);
    fluid.current.setAttribute("d",wall+" L460 66 H0Z");
    tint.current.setAttribute("gradientTransform","translate("+center.toFixed(2)+" 0)");
    glint.current.setAttribute("opacity",strength.toFixed(3));
    stream.current.setAttribute("transform","translate("+(offset.current+drift).toFixed(2)+" 0)");
  }

  useEffect(()=>{
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    function stop(){
      cancelAnimationFrame(animation.current);
      animation.current=null;
    }
    function change(){
      if(reduced.matches && animation.current!==null){
        stop();
        draw(pulseDuration);
        offset.current=(offset.current+cellStep)%cellPeriod;
        setPhase("settled");
      }
    }
    reduced.addEventListener("change",change);
    return ()=>{stop();reduced.removeEventListener("change",change);};
  },[]);

  function send(){
    if(animation.current!==null)return;
    if(still){
      draw(0);
      setPhase("settled");
      return;
    }
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      draw(pulseDuration*.75);
      setPhase("stretched");
      return;
    }
    setPhase("playing");
    let start;
    function tick(now){
      start ??= now;
      const elapsed=now-start;
      draw(elapsed);
      if(elapsed<pulseDuration){
        animation.current=requestAnimationFrame(tick);
      }else{
        animation.current=null;
        offset.current=(offset.current+cellStep)%cellPeriod;
        setPhase("settled");
      }
    }
    animation.current=requestAnimationFrame(tick);
  }

  return <section className="ht-pulse ht-panel" aria-labelledby="ht-pulse-title">
    <div>
      <h2 id="ht-pulse-title">Send a single pulse</h2>
      <p>The artery stretches and springs back. Watch how much faster the pressure wave travels than the red blood cells.</p>
      <button className="rs-outline" type="button" aria-disabled={playing} onClick={send}>
        {still?"Show at rest":playing?"Sending…":phase==="ready"?"Send pulse":"Send again"}
      </button>
      <span role="status" className="rs-sr">
        {playing?"Pressure is traveling along the artery.":still?
          "Still view. The wall stretches near the wrist while the cells have moved only a short distance. Select Show at rest to compare.":
          phase==="settled"?"The wave reached the wrist. The artery has returned to its resting width. The cells moved only a short distance.":""}
      </span>
    </div>
    <div>
      <svg className="ht-wave" viewBox="0 0 460 153" width="460" height="153" aria-hidden="true">
        <defs>
          <path id="ht-wall" ref={path} d={rest.wall}/>
          <linearGradient id="ht-edge">
            <stop stopColor="white" stopOpacity="0"/><stop offset=".07" stopColor="white"/>
            <stop offset=".93" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
          </linearGradient>
          <mask id="ht-ends" maskUnits="userSpaceOnUse" x="0" y="0" width="460" height="126">
            <rect width="460" height="126" fill="url(#ht-edge)"/>
          </mask>
          <linearGradient id="ht-fluid" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="66">
            <stop stopColor="#932f2f"/><stop offset=".58" stopColor="#681e25"/><stop offset="1" stopColor="#3b0e18"/>
          </linearGradient>
          <linearGradient id="ht-sheen" ref={tint} gradientUnits="userSpaceOnUse" x1="-94" x2="78">
            <stop stopColor="#ff9062" stopOpacity="0"/><stop offset=".54" stopColor="#ffdfac"/>
            <stop offset="1" stopColor="#ff9667" stopOpacity="0"/>
          </linearGradient>
          <radialGradient id="ht-rbc" cx=".46" cy=".46" r=".58">
            <stop stopColor="#99242a"/><stop offset=".36" stopColor="#b13731"/>
            <stop offset=".69" stopColor="#e56250"/><stop offset="1" stopColor="#9b2b2b"/>
          </radialGradient>
          <g id="ht-cell-group">
            {cells.map(([x,y,angle,size])=><g key={x} transform={"translate("+x+" "+y+") rotate("+angle+") scale("+size+")"}>
              <ellipse rx="12" ry="6.3" fill="url(#ht-rbc)"/>
              <path d="M-10 -2Q-5 -7 5 -5" stroke="#ffb38f" strokeOpacity=".58" fill="none" strokeLinecap="round"/>
            </g>)}
          </g>
          <g id="ht-half">
            <use href="#ht-wall" fill="none" stroke="#76212a" strokeWidth="15"/>
            <use href="#ht-wall" fill="none" stroke="#bd493e" strokeWidth="11"/>
            <use href="#ht-wall" fill="none" stroke="#ef8671" strokeWidth="2.6" y="-4"/>
            <use href="#ht-wall" fill="none" stroke="#ee9c7a" strokeWidth="1.3" y="4.8"/>
          </g>
        </defs>
        <g mask="url(#ht-ends)">
          <path ref={fluid} id="ht-fluid-shape" d={rest.wall+" L460 66 H0Z"} fill="url(#ht-fluid)"/>
          <use href="#ht-fluid-shape" transform="translate(0 130) scale(1 -1)"/>
          <g ref={stream} opacity=".95">
            {[-1,0,1].map(i=><use href="#ht-cell-group" key={i} x={i*cellPeriod}/>)}
          </g>
          <use href="#ht-half"/>
          <use href="#ht-half" transform="translate(0 130) scale(1 -1)" opacity=".86"/>
          <g ref={glint} opacity="0" stroke="url(#ht-sheen)" fill="none">
            <use href="#ht-wall" strokeWidth="12" opacity=".38"/>
            <use href="#ht-wall" strokeWidth="2.4" y="-4"/>
            <g transform="translate(0 130) scale(1 -1)">
              <use href="#ht-wall" strokeWidth="12" opacity=".38"/>
              <use href="#ht-wall" strokeWidth="2.4" y="-4"/>
            </g>
          </g>
        </g>
        <g fill="#ece6dd" fontSize="19"><text x="12" y="145">Heart</text><text x="448" y="145" textAnchor="end">Wrist</text></g>
      </svg>
    </div>
  </section>;
}

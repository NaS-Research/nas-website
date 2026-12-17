"use client";
import {useRef,useState} from "react";
import SaturnArticleView from "./saturn-article-view";
import SagittariusArticleView from "./sagittarius-article-view";

const root="/research/the-milky-way-collection/";
const entries=[
  {id:"earth",name:"Earth",title:"Earth at day and night",alt:"Earth with blue oceans in sunlight and city lights across the night side",
   width:1200,height:1200,src:root+"earth-day-night.webp",
   text:"Watch the sunlit edge sweep across Earth as it turns. On the dark side, city lights trace coastlines and gather around major cities.",
   credit:"NASA Black Marble",source:"https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/"},
  {id:"jupiter",name:"Jupiter",alt:"Jupiter’s striped clouds and Great Red Spot",width:1440,height:810,src:root+"jupiter-deck.webp",
   text:"Follow Jupiter’s cloud belts and look for the Great Red Spot, a storm wider than Earth. The storm and cloud colors are illustrated.",
   credit:"NASA · Jupiter facts",source:"https://science.nasa.gov/jupiter/jupiter-facts/"},
  {id:"uranus",name:"Uranus",alt:"Teal Uranus with thin rings on a steeply tilted axis",width:1440,height:810,src:root+"uranus-hero.webp",
   text:"Uranus spins on its side. Its thin rings follow the tilted equator, so they change shape as you move around the model.",
   credit:"NASA · Uranus facts",source:"https://science.nasa.gov/uranus/facts/"},
];
const site="https://nasresearch.bio/institute/3d-studio?model=";

export default function LivePlanetDeck(){
 const [index,setIndex]=useState(0), swipe=useRef(null);
 const active=entries[index];
 function step(delta){setIndex(i=>(i+delta+entries.length)%entries.length)}
 function handleKeys(e){
  if(e.target.closest("canvas"))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
   e.preventDefault();step(e.key==="ArrowLeft"?-1:1);
  }else if(e.key==="Home"||e.key==="End"){
   e.preventDefault();setIndex(e.key==="Home"?0:entries.length-1);
  }
 }
 function touchStart(e){const t=e.changedTouches[0];swipe.current=t?[t.clientX,t.clientY]:null}
 function touchEnd(e){
  const t=e.changedTouches[0],start=swipe.current;swipe.current=null;
  if(!t||!start)return;
  const dx=t.clientX-start[0],dy=t.clientY-start[1];
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)step(dx>0?-1:1);
 }
 return <section className="mw-planet-deck" role="region" aria-label="Planet models" onKeyDown={handleKeys}>
  <div className="mw-planet-nav">
   <span className="mw-gallery-hint" aria-live="polite" aria-atomic="true">{active.name}, {index+1} of {entries.length}</span>
   <button type="button" onClick={()=>step(-1)} aria-label="Previous planet" aria-controls="mw-active-planet">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h16M10 6l-6 6 6 6"/></svg>
   </button>
   <button type="button" onClick={()=>step(1)} aria-label="Next planet" aria-controls="mw-active-planet">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
   </button>
  </div>
  <div id="mw-active-planet" className="mw-planet-slide" data-article-model={active.id} role="group" aria-label={active.name}>
   {active.id==="earth"
    ? <SagittariusArticleView key={active.id} study={active} sizes="(max-width:600px) calc(100vw - 32px), 900px" subject="earth"/>
    : <SaturnArticleView key={active.id} study={active} sizes="(max-width:600px) calc(100vw - 32px), 900px" subject={active.id}/>}
   <div className="mw-planet-copy" onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={()=>{swipe.current=null}}>
    <div>
     <h3>{active.title??active.name}</h3>
     <p>{active.text}</p>
     <p className="mw-planet-credit">
      {active.id==="earth"&&"Night lights: "}<a href={active.source}>{active.credit}</a>{active.id==="earth"&&" (2016 satellite composite)."}
     </p>
    </div>
    <a className="mw-planet-open" href={site+active.id}>Open in 3D Studio</a>
   </div>
  </div>
 </section>;
}

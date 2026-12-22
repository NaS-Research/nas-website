"use client";

import {useId, useState} from "react";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {STORAGE_KEY, entry, sections} from "./catalog.mjs";
import {airwayStates, course, film, lessons, sources, teaching} from "./course.mjs";
import {AirwayRoute, CaseTimeline, SignalingPathway} from "./Activities";
import * as progressApi from "./progress.mjs";

const lessonNarration = {
  "airway-narrowing": "/learn/albuterol/narration/01-airway-narrowing-175cf868a146.mp3",
  "receptor-signaling": "/learn/albuterol/narration/02-receptor-signaling-163d825adb60.mp3",
  "applied-case": "/learn/albuterol/narration/03-applied-case-e02778016eb0.mp3",
};

const moduleConfig = {
  entry, sections, lessons, teaching, course, sources,
  storageKey: STORAGE_KEY,
  narration: lessonNarration,
  eyebrow: "Respiratory pharmacology · 15–20 min",
  intro: "Maya stops halfway up the stairs, wheezing. After using her inhaler, breathing feels easier. Follow her breath and the medicine to see what changed.",
  coverAlt: "A blue metered-dose inhaler with a metal canister",
  reviewTitle: "Albuterol in review.",
  footer: "Albuterol module",
  film: {...film, prompt: "Watch what happens to the airway muscle, swollen lining, and mucus after a puff of albuterol."},
  resources: [
    ["Albuterol profile", "/institute/drug-library/albuterol"],
    ["Inhaler in 3D", "/institute/3d-studio?model=generic-capped-inhaler"],
    ["Respiratory module", "/institute/respiratory#airways"],
  ],
};

const tau = Math.PI * 2;
const polar = (a, r) => [r * Math.cos(a), r * Math.sin(a)].map(n => n.toFixed(2)).join(" ");
function contour(radius, start = 0, span = tau, samples = 200) {
  return Array.from({length: samples + 1}, (_, i) => {
    const a = start + span * i / samples;
    return (i ? "L" : "M") + polar(a, radius(a));
  }).join("") + (span === tau ? "Z" : "");
}

// Shared geometry keeps every layer registered as the airway constricts.
function airwayProfile(state) {
  const tight = state === "muscle" || state === "flare";
  const swollen = ["swelling", "flare", "relief"].includes(state);
  const mucus = ["mucus", "flare", "relief"].includes(state);
  const outer = a => (tight ? 138 : 153) + 2.4*Math.sin(3*a) + 1.9*Math.cos(5*a+.7) + Math.sin(13*a);
  const inner = a => outer(a) - (tight ? 32 : 24) - 2*Math.sin(6*a);
  const lumen = a => inner(a) - (swollen ? 42 : 22)
    - (tight ? 15 : 4) * (.5 + .5*Math.cos(9*a + .6*Math.sin(4*a))) ** 2
    - (swollen ? 4 : 1)*Math.cos(4*a+.4);
  return {tight, swollen, mucus, outer, inner, lumen};
}

function AirwayCutaway({state, label, focus}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const paint = key => "url(#" + id + key + ")";
  const {tight, swollen, mucus, outer, inner, lumen} = airwayProfile(state);
  const opening = contour(lumen);
  const fade = layer => focus && focus !== layer ? .27 : 1;
  const mucousEdge = state === "flare" ? 10 : state === "relief" ? 45 : 60;
  const description = airwayStates.find(item => item.id === state).description;
  return <svg className="albuterol-airway-section" data-airway-state={state} viewBox="-172 -172 344 344"
    role="img" aria-label={label + ". " + description}>
    <defs>
      <clipPath id={id+"clip"}><path d={opening}/></clipPath>
      {[
        ["muscle", "#ffaf87", tight ? "#bc4338" : "#a84c43", "#53202a"],
        ["wall", "#ffcfac", swollen ? "#ed8076" : "#cd7869", "#8a4547"],
        ["rim", "#fff2d4", "#ffa798", "#bf6767"],
        ["gel", "#fff3b2", "#d89837", "#80451b"]
      ].map(([key,light,mid,dark]) => <linearGradient key={key} id={id+key} x1=".2" y1="0" x2=".78" y2="1">
        <stop stopColor={light}/><stop offset=".46" stopColor={mid}/><stop offset="1" stopColor={dark}/>
      </linearGradient>)}
      <radialGradient id={id+"depth"}>
        <stop stopColor="#030205"/><stop offset=".68" stopColor="#10090d"/><stop offset="1" stopColor="#492127"/>
      </radialGradient>
    </defs>
    <g opacity={fade("muscle")}>
      <path d={contour(outer)+contour(inner)} fillRule="evenodd" fill={paint("muscle")} stroke="#d57d6b" strokeWidth="1.2"/>
      {Array.from({length: 8}, (_, i) => <path key={i}
        d={contour(a => outer(a) + (inner(a)-outer(a))*(i+1)/9 + Math.sin(11*a+i)*1.15)}
        fill="none" stroke={i%2 ? "#641c2c" : "#ffca9d"} opacity=".36" strokeWidth={i%2 ? 1.6 : 1}/>)}
      {Array.from({length: 72}, (_, i) => {
        const a = i*tau/72;
        const r = outer(a) - (outer(a)-inner(a))*(.2+.29*(i%3));
        return <ellipse key={i} rx={tight?4:5.8} ry="1.3" fill="#5f1c34" opacity=".68"
          transform={"translate("+polar(a,r)+") rotate("+(i*5+90)+")"}/>;
      })}
    </g>
    <g opacity={fade("lining")}>
      <path d={contour(inner)+opening} fillRule="evenodd" fill={paint("wall")} stroke="#652939" strokeWidth="2"/>
      {Array.from({length: 36}, (_,i) => {
        const a=i*tau/36;
        return <g key={i} transform={"translate("+polar(a,inner(a)-(swollen?14:6))+") rotate("+(i*10)+")"}>
          <ellipse rx={swollen?3.7:1.8} ry={swollen?6:3.5} fill="#a24450" stroke="#ffc4ad" opacity=".6"/>
          {swollen && <ellipse cx="-9" cy="5" rx="2" ry="3.2" fill="#8c3742" opacity=".6"/>}
        </g>;
      })}
      <path d={contour(a=>lumen(a)+10)} fill={paint("rim")} stroke="#923f4c" strokeWidth="1.4"/>
      {Array.from({length: 104}, (_,i) => {
        const a=i*tau/104;
        return <path key={i} d={"M"+polar(a,lumen(a))+"L"+polar(a,lumen(a)+9)}
          stroke="#833646" strokeWidth=".95" opacity=".55"/>;
      })}
    </g>
    <path d={opening} fill={paint("depth")} stroke={focus==="lumen"?"#ffe19a":"#ffe0c6"} strokeWidth={focus==="lumen"?3:1.8}/>
    {mucus && <g clipPath={paint("clip")} opacity={fade("mucus")}>
      <g transform={"translate(0 "+mucousEdge+")"}>
        <path d="M-125 -48 Q-91 -50 -78 -19 C-49 28 -22 -22 12 -3 S67 16 86 -39 L130 -61 V120 H-125Z"
          fill={paint("gel")} stroke="#ffe69e" strokeWidth="2"/>
        <path d="M-64 0 Q-51 9 -29 0 M-19 -2 Q-6 -6 6 0 M24 9 Q43 18 58 9"
          fill="none" stroke="#fff7d8" strokeWidth="3" strokeLinecap="round" opacity=".82"/>
        {[-48,-24,-8,12,33,49].map((x,i)=><circle key={x} cx={x} cy={12+i%3*5} r={2+i%3} fill="#965517" stroke="#ffdfa1" opacity=".62"/>)}
      </g>
    </g>}
  </svg>;
}

function AirwayComparison() {
  const [current, setCurrent] = useState(1);
  const [focus, setFocus] = useState("");
  const selected = airwayStates[current];
  const relief = selected.id === "relief";
  const baseline = relief ? "flare" : "open";
  const baselineLabel = relief ? "During a flare" : "Resting airway";
  const layers = [
    ["muscle", "Smooth muscle", "The red outer band encircles the airway. When it tightens, it pulls the wall inward and the lining folds."],
    ["lining", "Lining", "The pink lining borders the air space. Swelling thickens it inward, even when the muscle relaxes."],
    ["mucus", "Mucus", airwayProfile(selected.id).mucus ? "The gold material takes up space inside the airway. Relaxing the muscle does not clear it away." : "No mucus buildup is shown here. Choose Mucus buildup to see it occupy the opening."],
    ["lumen", "Lumen", "The dark space is the open path for air. A narrower path makes airflow more difficult."]
  ];
  return <section className="rs-feature" aria-labelledby="albuterol-airway-title">
    <h2 id="albuterol-airway-title">Explore a cross-section.</h2>
    <p>Choose a change to see how it affects the space for air. Select After albuterol to compare the same airway before and after treatment.</p>
    <div className="albuterol-airway-controls" role="group" aria-label="Airway changes">
      {airwayStates.map(({id, label}, index) => <button key={id} type="button" aria-pressed={index === current} onClick={() => {setCurrent(index); setFocus("");}}>
        {label}
      </button>)}
    </div>
    <figure>
      <div className="albuterol-airway">
        <div><AirwayCutaway state={baseline} label={baselineLabel} focus={focus}/><h3>{baselineLabel}</h3></div>
        <div><AirwayCutaway state={selected.id} label={selected.label} focus={focus}/><h3>{selected.label}</h3></div>
      </div>
      <figcaption className="albuterol-airway-caption">
        <div className="airway-key" role="group" aria-label="Highlight a layer">
          {layers.map(([key,name]) => <button type="button" key={key} data-layer={key}
            aria-pressed={focus === key} onClick={() => setFocus(focus === key ? "" : key)}>
            {name}
          </button>)}
        </div>
        <p role="status">{layers.find(([key]) => key === focus)?.[2] ?? selected.description}</p>
        <p className="rs-small">Select a layer to highlight it. These views illustrate how the airway changes. Sizes vary from person to person.</p>
      </figcaption>
    </figure>
  </section>;
}

export default function Journey({images, models}) {
  function renderActivity(id) {
    if (id === sections[0]) return <><AirwayRoute models={models} images={images}/><AirwayComparison/></>;
    if (id === sections[1]) return <SignalingPathway model={models.receptor} poster={images.receptor}/>;
    return <CaseTimeline model={models.lungs} poster={images.lungs}/>;
  }
  return <GuidedLearningModule module={moduleConfig} progressApi={progressApi} renderActivity={renderActivity} className="albuterol-module"/>;
}

"use client";

import {useState} from "react";
import Link from "next/link";
import {Icon} from "../respiratory/UI";
import {caseTimeline, lessonAudio, signals} from "./course.mjs";

export function LessonAudio({index}) {
  const {src, transcript} = lessonAudio[index];
  return <section className="albuterol-listen" aria-labelledby="albuterol-listen-title">
    <h2 id="albuterol-listen-title">Listen to the walkthrough</h2>
    <audio controls preload="none" aria-label="Lesson audio walkthrough">
      <source src={src} type="audio/mp4"/>
      <a href={src}>Download lesson audio</a>
    </audio>
    <details className="rs-details">
      <summary>Read the audio transcript</summary>
      <div><p>{transcript}</p></div>
    </details>
  </section>;
}

const airwayRoute = [
  {label: "Trachea", description: "The windpipe carries Maya’s breath down toward the chest.", x: 49.5, y: 20},
  {label: "Main bronchi", description: "At the first split, one branch enters each lung.", x: 56, y: 48},
  {label: "Smaller bronchi", description: "The branches divide again to carry air toward smaller regions of the lung.", x: 28, y: 49},
  {label: "Bronchiole", description: "The close-up shows a small airway leading toward tiny air sacs. Smooth muscle around small airways can tighten and narrow the opening.", x: 29, y: 22},
];

export function AirwayRoute({tree, acinus}) {
  const [step, setStep] = useState(0);
  const current = airwayRoute[step];
  const closeup = step === airwayRoute.length - 1;

  return <section className="rs-feature" aria-labelledby="albuterol-route-title">
    <h2 id="albuterol-route-title">Follow Maya’s breath</h2>
    <p>Select a stop to trace the route from the windpipe to a small airway.</p>
    <div className="albuterol-activity-grid">
      <figure className="albuterol-model">
        <div className="albuterol-route-figure" data-closeup={closeup}>
          <img src={closeup ? acinus : tree} width={closeup ? 960 : 640} height={closeup ? 720 : 640}
            alt={closeup ? "Cutaway showing a small airway and the nearby air sacs" : "Trachea and branches of the bronchial tree"} loading="lazy"/>
          <span className="albuterol-route-pin" aria-hidden="true" style={{left: current.x + "%", top: current.y + "%"}}>{step + 1}</span>
        </div>
        <figcaption>{closeup ? "Alveolar acinus cutaway" : "Bronchial tree"}</figcaption>
      </figure>
      <div>
        <div className="rs-labels" role="group" aria-label="Airway stops">
          {airwayRoute.map(({label}, index) => <button type="button" key={label} aria-pressed={index === step} onClick={() => setStep(index)}>
            <span aria-hidden="true">{index + 1}</span>{label}<Icon size={16}/>
          </button>)}
        </div>
        <div className="rs-focus" role="status" aria-atomic="true"><h3>{current.label}</h3><p>{current.description}</p></div>
      </div>
    </div>
  </section>;
}

export function SignalingPathway({receptor}) {
  const [step, setStep] = useState(0);
  return <section className="rs-feature" aria-labelledby="albuterol-pathway-title">
    <h2 id="albuterol-pathway-title">From receptor to relaxation</h2>
    <p>Select each stage to see where the signal goes after albuterol reaches the airway muscle cell.</p>
    <div className="albuterol-activity-grid">
      <figure className="albuterol-model albuterol-model--receptor">
        <img src={receptor} alt="Molecular model of the beta-2 adrenergic receptor" width={360} height={360} loading="lazy"/>
        <figcaption>
          β₂ adrenergic receptor
          <Link className="rs-link" href="/learn/anatomy?model=beta2-adrenergic-receptor">Explore in 3D <Icon name="open" size={15}/></Link>
        </figcaption>
      </figure>
      <div>
        <ol className="albuterol-signal-steps" aria-label="Signaling steps">
          {signals.map(([name], index) => <li key={name}>
            <button type="button" aria-pressed={index === step} onClick={() => setStep(index)}>
              <span aria-hidden="true">{index + 1}</span>{name}
            </button>
          </li>)}
        </ol>
        <div className="rs-focus" role="status" aria-atomic="true">
          <p className="rs-small">{step === 0 ? "At the cell membrane" : "Inside the muscle cell"}</p>
          <h3>{signals[step][0]}</h3><p>{signals[step][1]}</p>
        </div>
      </div>
    </div>
  </section>;
}

export function CaseTimeline({lungs}) {
  const [moment, setMoment] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = caseTimeline[moment];

  return <section className="rs-feature" aria-labelledby="albuterol-case-title">
    <h2 id="albuterol-case-title">Read Maya’s timeline</h2>
    <p>Choose a moment. Say what you think the timing tells you, then check your interpretation.</p>
    <div className="albuterol-activity-grid">
      <figure className="albuterol-model">
        <img src={lungs} alt="Front view of the lungs and the branching airway between them" width={1612} height={1210} loading="lazy"/>
        <figcaption>Human lungs and airway</figcaption>
      </figure>
      <div>
        <div className="albuterol-airway-controls" role="group" aria-label="Case moments">
          {caseTimeline.map(({label}, index) => <button key={label} type="button" aria-pressed={index === moment} onClick={() => {
            setMoment(index);
            setRevealed(false);
          }}>{label}</button>)}
        </div>
        <div className="rs-focus">
          <h3>{current.observation}</h3>
          <p>{current.prompt}</p>
          <button type="button" className="rs-link" aria-expanded={revealed} aria-controls="albuterol-case-interpretation"
            onClick={() => setRevealed(!revealed)}>{revealed ? "Hide interpretation" : "Reveal interpretation"}</button>
          <p id="albuterol-case-interpretation" role="status">{revealed ? current.interpretation : null}</p>
        </div>
      </div>
    </div>
  </section>;
}

"use client";

import {useState} from "react";
import ContextualText, {contextualParts} from "@/components/clinical-library/ContextualText";
import {studyLinks} from "@/lib/clinical-relations/study-links.mjs";
import Link from "next/link";
import InlineModelPreview from "@/components/anatomy-studio/InlineModelPreview";
import {Icon} from "../respiratory/UI";
import {caseTimeline, signals} from "./course.mjs";

function cameraView(target, direction, distance, label, align = "right") {
  const callout = label ? {label, position: target, align} : undefined;
  return {target, direction, distance, callout};
}

const airwayOverview = cameraView([0, 0, 0], [0, 0, 1], 5.2);
const airwayRoute = [
  {
    label: "Trachea",
    description: "The windpipe carries Maya’s breath down toward the chest.",
    view: cameraView([0, 1.2, -.3], [.3, .08, 1], 2.45, "Trachea"),
  },
  {
    label: "Main bronchi",
    description: "At the first split, one branch enters each lung.",
    view: cameraView([0, .5, -.2], [-.28, .04, 1], 2.65, "Main bronchi"),
  },
  {
    label: "Smaller bronchi",
    description: "The branches divide again to carry air toward smaller regions of the lung.",
    view: cameraView([1.12, .12, .06], [.52, .02, 1], 2.2, "Smaller bronchi", "left"),
  },
  {
    label: "Bronchiole",
    description: "The close-up shows a small airway leading toward tiny air sacs. Smooth muscle around small airways can tighten and narrow the opening.",
    view: cameraView([-1.03, .95, -.08], [-.27, .12, 1], 3.4, "Bronchiole"),
  },
];

const receptorOverview = cameraView([0, .1, 0], [.1, .28, 1], 5.2);
const receptorLandmarkView = {
  ...receptorOverview,
  // Anchor on the front-facing gold TM6 ribbon of the normalized receptor.
  callout: {label: "β₂ receptor", position: [-.14, -.04, .52], align: "right"},
};

const lungViews = [
  cameraView([0, .26, .04], [.18, .02, 1], 4.8),
  cameraView([0, -.04, 0], [-.64, .16, 1], 5.6),
  cameraView([0, .36, -.1], [.65, .03, 1], 4.0),
];

function GuidedModel({asset, poster, view, diagram, children}) {
  return <figure className="albuterol-model">
    <InlineModelPreview key={asset.id} className="albuterol-guided-model" asset={asset} guidedView={view}
      poster={<img src={poster} alt={asset.label + " preview"} loading="lazy"/>}/>
    {diagram}
    <figcaption>{children}</figcaption>
  </figure>;
}

export function AirwayRoute({models, images}) {
  const [step, setStep] = useState(null);
  const current = airwayRoute[step];
  const closeup = step === airwayRoute.length - 1;
  const asset = closeup ? models.acinus : models.tree;

  return <section className="rs-feature" aria-labelledby="albuterol-route-title">
    <h2 id="albuterol-route-title">Follow Maya’s breath</h2>
    <p>Select a stop to turn the model and look closer at each part of the airway.</p>
    <div className="albuterol-activity-grid">
      <GuidedModel asset={asset} poster={closeup ? images.acinus : images.tree} view={current?.view ?? airwayOverview}>
        <span>{closeup ? "Alveolar acinus cutaway" : "Bronchial tree"}</span>
        <Link className="rs-link" href="/institute/3d-studio?model=lungs">Open lungs in Anatomy Studio</Link>
      </GuidedModel>
      <div>
        <div className="rs-labels" role="group" aria-label="Airway stops">
          {airwayRoute.map(({label}, index) => <button type="button" key={label} aria-pressed={index === step} onClick={() => setStep(index)}>
            <span aria-hidden="true">{index + 1}</span>{label}<Icon size={16}/>
          </button>)}
        </div>
        <div className="rs-focus" role="status" aria-atomic="true"><h3>{current?.label ?? "Branching airways"}</h3><p>{current?.description ?? "Start at the trachea and follow the branches into the lung."}</p></div>
      </div>
    </div>
  </section>;
}

const pathwayLabels = ["β₂ receptor", "Gs", "Adenylyl cyclase", "cAMP", "PKA"];

function PathwayDiagram({step}) {
  return <div className="albuterol-pathway-diagram" aria-hidden="true">
    <p>Signal inside the cell</p>
    <ol>
      {pathwayLabels.map((label, index) => <li key={label} data-active={index === step}>
        <span>{index + 1}</span>
        {label}
      </li>)}
    </ol>
  </div>;
}

export function SignalingPathway({model, poster}) {
  const [step, setStep] = useState(0);
  return <section className="rs-feature" aria-labelledby="albuterol-pathway-title">
    <h2 id="albuterol-pathway-title">From receptor to relaxation</h2>
    <p>The 3D model shows the β₂ receptor in the <ContextualText parts={contextualParts("membrane", "albuterol:signaling", undefined, undefined, studyLinks)}/>. Select a stage to highlight it in the diagram below.</p>
    <div className="albuterol-activity-grid">
      <GuidedModel asset={model} poster={poster} view={step === 0 ? receptorLandmarkView : receptorOverview} diagram={<PathwayDiagram step={step}/>}>
        <span>β₂ receptor in the membrane</span>
        <Link className="rs-link" href="/institute/3d-studio?model=beta2-adrenergic-receptor">Open in Anatomy Studio</Link>
      </GuidedModel>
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

export function CaseTimeline({model, poster}) {
  const [moment, setMoment] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = caseTimeline[moment];

  return <section className="rs-feature" aria-labelledby="albuterol-case-title">
    <h2 id="albuterol-case-title">Read Maya’s timeline</h2>
    <p>Choose a moment. Say what you think the timing tells you, then check your interpretation.</p>
    <div className="albuterol-activity-grid">
      <GuidedModel asset={model} poster={poster} view={lungViews[moment]}>
        Lung anatomy shown for context
      </GuidedModel>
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

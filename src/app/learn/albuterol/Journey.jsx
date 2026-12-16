"use client";

import {useState} from "react";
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
    ["Albuterol profile", "/learn/pharmacy/drugs/albuterol"],
    ["Inhaler in 3D", "/learn/anatomy?model=generic-capped-inhaler"],
    ["Respiratory module", "/learn/respiratory#airways"],
  ],
};

function AirwayCutaway({state}) {
  return <div className="albuterol-airway-section" data-airway-state={state} aria-hidden="true">
    <span className="albuterol-airway-opening"/>
  </div>;
}

function AirwayComparison() {
  const [current, setCurrent] = useState(1);
  const selected = airwayStates[current];
  return <section className="rs-feature" aria-labelledby="albuterol-airway-title">
    <h2 id="albuterol-airway-title">Explore a cross-section.</h2>
    <p>Choose a change and compare the opening with a resting airway. Then compare a flare with the same airway after albuterol.</p>
    <div className="albuterol-airway-controls" role="group" aria-label="Airway changes">
      {airwayStates.map(({id, label}, index) => <button key={id} type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>
        {label}
      </button>)}
    </div>
    <figure>
      <div className="albuterol-airway">
        <div><AirwayCutaway state="open"/><h3>Resting airway</h3></div>
        <div><AirwayCutaway state={selected.id}/><h3>{selected.label}</h3></div>
      </div>
      <figcaption className="albuterol-airway-caption">
        <p role="status">{selected.description}</p>
        <p className="rs-small">Cross-section through one airway. The dark opening is the lumen. The outer band represents muscle, the pink ring is the lining, and the gold patch represents mucus.</p>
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

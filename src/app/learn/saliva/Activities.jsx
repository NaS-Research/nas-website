"use client";

import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import InlineModelPreview from "@/components/anatomy-studio/InlineModelPreview";
import {Icon, Switches} from "../respiratory/UI";
import {film, glands} from "./course.mjs";

// Positions within the square crop of the film’s published cutaway.
const markers = [[59, 46], [46, 74], [33, 63]];
const acinusView = {target: [0, 0, 0], direction: [0, 0, 1], distance: 5.4};

export function GlandMap() {
  const [active, select] = useState(0);
  const [label, location, description] = glands[active];
  return <section className="rs-feature" aria-labelledby="saliva-map-title">
    <h2 id="saliva-map-title">Locate each gland</h2>
    <p>Choose a gland to find it on the film’s side-view cutaway and trace where its saliva enters the mouth.</p>
    <div className="saliva-grid">
      <figure className="saliva-figure">
        <div className="saliva-map">
          <Image src={film.cover.src} fill sizes="(max-width: 740px) 92vw, 48vw"
            alt="Side-view cutaway of the cheek and jaw showing the three major salivary glands"/>
          {markers.map(([left, top], index) => <button key={glands[index][0]} type="button" className="rs-pin"
            style={{left: left + "%", top: top + "%"}} aria-label={glands[index][0]}
            aria-pressed={active === index} onClick={() => select(index)}><span>{index + 1}</span></button>)}
        </div>
        <figcaption>One side shown. The major glands come in pairs.</figcaption>
      </figure>
      <div>
        <div className="rs-labels" role="group" aria-label="Major salivary glands">
          {glands.map(([name], index) => <button key={name} type="button" aria-pressed={active === index} onClick={() => select(index)}>
            <span aria-hidden="true">{index + 1}</span>{name}<Icon size={16}/>
          </button>)}
        </div>
        <div className="rs-focus" role="status" aria-atomic="true">
          <p className="rs-small">{location}</p><h3>{label}</h3><p>{description}</p>
        </div>
      </div>
    </div>
  </section>;
}

const fluidStages = {
  primary: {label: "At the acinus", salt: 6, water: 6, text: "Chloride enters the lumen. Sodium follows the electrical gradient, and water follows by osmosis."},
  duct: {label: "After the duct", salt: 3, water: 6, text: "Duct cells take back sodium and chloride, and relatively little water leaves. Less salt remains per amount of water."},
  compare: {label: "If water followed salt", salt: 3, water: 3, text: "In this hypothetical comparison, salt and water fall in the same proportion. The ratio stays the same as the starting fluid."},
};

function Tokens({label, count, kind}) {
  return <div className="saliva-tokens"><span>{label}</span>
    <div className="saliva-token-track" data-kind={kind} aria-hidden="true">
      {Array.from({length: 6}, (_, index) => <i key={index} data-present={index < count}/>)}
    </div>
    <span className="rs-sr">{count} relative units</span>
  </div>;
}

const secretionSteps = [
  ["Nerve signal", "Parasympathetic nerves release acetylcholine near the acinar cells."],
  ["Calcium rises", "The message raises calcium inside an acinar cell. Calcium is a signal within the cell."],
  ["Chloride enters", "Calcium opens chloride channels facing the lumen. Chloride moves into this central space."],
  ["Sodium follows", "The electrical gradient draws sodium toward the lumen, mainly between the cells."],
  ["Water follows", "Water moves toward the solutes by osmosis. Primary saliva forms in the lumen and flows into the duct."],
];

export function AcinusExplorer({model, poster}) {
  const [stage, choose] = useState(0);
  const [label, explanation] = secretionSteps[stage];
  return <section className="rs-feature" aria-labelledby="saliva-acinus-title">
    <h2 id="saliva-acinus-title">Build the first drop</h2>
    <p>Follow each step from the nerve signal to the first fluid. The cutaway shows where this happens in the gland.</p>
    <div className="saliva-grid">
      <figure className="saliva-figure">
        <InlineModelPreview asset={model} className="saliva-cutaway" guidedView={acinusView}
          poster={<img src={poster} alt="Cutaway of parotid secretory cells and the adjoining duct" width={640} height={480} loading="lazy"/>}/>
        <figcaption>
          <span>Parotid acinus and adjoining duct</span>
          <Link className="rs-link" href="/learn/anatomy?model=parotid-acinus-and-duct-cutaway">Open in Anatomy Studio</Link>
        </figcaption>
      </figure>
      <div>
        <div className="rs-labels" role="group" aria-label="Acinar secretion stages">
          {secretionSteps.map(([name], index) => <button key={name} type="button" aria-pressed={stage === index} onClick={() => choose(index)}>
            <span aria-hidden="true">{index + 1}</span>{name}<Icon size={16}/>
          </button>)}
        </div>
        <div className="rs-focus" role="status" aria-atomic="true"><h3>{label}</h3><p>{explanation}</p></div>
      </div>
    </div>
  </section>;
}

export function DuctComparison() {
  const [stage, choose] = useState("duct");
  const {label, salt, water, text} = fluidStages[stage];
  return <section className="rs-feature" aria-labelledby="saliva-transport-title">
    <h2 id="saliva-transport-title">Change the mix</h2>
    <p>Compare the fluid at the acinus with the fluid after the duct. Then try a hypothetical duct that removes water in the same proportion as salt.</p>
    <Switches label="Fluid stages" options={Object.entries(fluidStages).map(([id, value]) => [id, value.label])}
      value={stage} choose={choose}/>
    <div className="saliva-grid saliva-samples">
      <div className="saliva-fluid">
        <h3>At the acinus</h3>
        <Tokens label="Sodium and chloride" count={6} kind="salt"/>
        <Tokens label="Water" count={6} kind="water"/>
      </div>
      <div className="saliva-fluid" role="status" aria-atomic="true">
        <h3>{label}</h3>
        <Tokens label="Sodium and chloride" count={salt} kind="salt"/>
        <Tokens label="Water" count={water} kind="water"/>
      </div>
    </div>
    <p>{text}</p>
    <p className="rs-small">The bars show relative amounts in a simplified example. Duct cells also add bicarbonate.</p>
  </section>;
}

const jobs = [
  ["Swallow", "The dry cracker softens", "Water and lubrication let the tongue gather the crumbs into a bolus."],
  ["Digest", "Starch starts to break down", "Salivary amylase acts on starch while Lina chews. A moist cracker by itself does not tell you how much starch has been broken down."],
  ["Buffer", "Saliva helps limit a drop in pH", "Bicarbonate buffers acid from the lemon. The pH may still fall, but buffering can make the change smaller."],
];

export function BiteCase() {
  const [active, select] = useState(0);
  return <section className="rs-feature" aria-labelledby="saliva-case-title">
    <h2 id="saliva-case-title">Read the clues in one bite</h2>
    <p>Choose one job of saliva. Predict what Lina could observe, then open the explanation.</p>
    <Switches label="Jobs of saliva" options={jobs.map(([name], index) => [index, name])} value={active} choose={select}/>
    <details key={active} className="rs-details saliva-case-clue">
      <summary>{jobs[active][1]}</summary>
      <div><p>{jobs[active][2]}</p></div>
    </details>
  </section>;
}

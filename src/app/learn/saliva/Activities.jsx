"use client";

import {useState} from "react";
import Image from "next/image";
import {Icon, Switches} from "../respiratory/UI";
import {glands} from "./course.mjs";

// Positions within the square crop of the native 4K film frame.
const markers = [[59, 46], [46, 74], [33, 63]];

export function GlandMap() {
  const [active, select] = useState(0);
  const [challenge, setChallenge] = useState(null);
  const [guess, setGuess] = useState(null);
  const clues = ["opens near an upper second molar", "opens beside the fold beneath the tongue", "has many openings along the sublingual fold"];
  const solved = challenge !== null && guess === challenge;
  function ask(index) { setChallenge(index); setGuess(null); }
  function identify(index) {
    select(index);
    if (challenge !== null) setGuess(index);
  }
  const [label, location, description] = glands[active];
  return <section className="rs-feature" aria-labelledby="saliva-map-title">
    <h2 id="saliva-map-title">Locate each gland</h2>
    <p>Choose a gland to find it on the film’s side-view cutaway and trace where its saliva enters the mouth.</p>
    <div className="saliva-grid">
      <figure className="saliva-figure">
        <div className="saliva-map">
          <Image src="/learn/saliva/gland-cutaway-4k-cde5b9224cce.jpg" fill unoptimized sizes="(max-width: 740px) 92vw, 48vw"
            alt="Side-view cutaway of the cheek and jaw showing the three major salivary glands"/>
          {markers.map(([left, top], index) => <button key={glands[index][0]} type="button" className="rs-pin"
            style={{left: left + "%", top: top + "%"}} aria-label={glands[index][0]}
            aria-pressed={(challenge === null ? active : guess) === index} onClick={() => identify(index)}><span>{index + 1}</span></button>)}
        </div>
        <figcaption>One side shown. The major glands come in pairs.</figcaption>
      </figure>
      <div>
        <div className="rs-labels" role="group" aria-label="Major salivary glands">
          {glands.map(([name], index) => <button key={name} type="button" aria-pressed={(challenge === null ? active : guess) === index} onClick={() => identify(index)}>
            <span aria-hidden="true">{index + 1}</span>{name}<Icon size={16}/>
          </button>)}
        </div>
        {challenge !== null && <div className="saliva-experiment">
          <p role="status">Which gland {clues[challenge]}?</p>
          {guess !== null && <p role="status">{solved ? "Exactly. " : "Try another gland. "}{description}</p>}
          {solved && <button type="button" className="rs-link" onClick={() => ask(challenge === 2 ? null : challenge + 1)}>{challenge === 2 ? "Finish and explore" : "Next clue"}</button>}
          {!solved && <button type="button" className="rs-link" onClick={() => ask(null)}>Return to map</button>}
        </div>}
        {challenge === null && <div className="rs-focus" role="status" aria-atomic="true">
          <p className="rs-small">{location}</p><h3>{label}</h3><p>{description}</p>
          <button type="button" className="rs-link saliva-experiment" onClick={() => ask(0)}>Test yourself on the map</button>
        </div>}
      </div>
    </div>
  </section>;
}

const fluidStages = {
  primary: {label: "At the acinus", text: "Chloride enters the lumen. Sodium follows the electrical gradient, and water follows by osmosis."},
  duct: {label: "After the duct", text: "Duct cells take back sodium and chloride, and relatively little water leaves. Less salt remains per amount of water."},
  compare: {label: "If water followed salt", text: "In this hypothetical comparison, salt and water fall in the same proportion. The ratio stays the same as the starting fluid."},
};

function Tokens({label, count, kind}) {
  return <div className="saliva-tokens"><span>{label}</span>
    <div className="saliva-token-track" data-kind={kind} aria-hidden="true">
      {Array.from({length: 6}, (_, index) => <i key={index} data-present={index < count}/>)}
    </div>
    <span className="rs-sr">{count} relative units</span>
  </div>;
}

export {default as AcinusExplorer} from "./AcinusExplorer";

export function DuctComparison() {
  const [stage, choose] = useState("duct");
  const [removed, change] = useState(3);
  const {label, text} = fluidStages[stage];
  const salt = stage === "primary" ? 6 : 6 - removed;
  const water = stage === "compare" ? salt : 6;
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
    {stage !== "primary" && <div className="saliva-experiment">
      <label>Salt taken back by the duct · <output>{removed} of 6 units</output>
        <input type="range" min="0" max="5" value={removed} onChange={event => change(Number(event.target.value))}/>
      </label>
      <p role="status">Salt concentration is <strong>{Math.round(100 * salt / water)}%</strong> of the starting concentration.</p>
    </div>}
    <p>{stage !== "primary" && !removed ? "Move the slider to remove salt. Watch what happens to the water." : text}</p>
    <p className="rs-small">The bars show relative amounts in a simplified example. Duct cells also add bicarbonate.</p>
  </section>;
}

const jobs = [
  ["Swallow", "The dry cracker softens", "Water and lubrication let the tongue gather the crumbs into a bolus."],
  ["Digest", "Starch starts to break down", "Salivary amylase acts on starch while Lina chews. A moist cracker by itself does not tell you how much starch has been broken down."],
  ["Buffer", "Saliva helps limit a drop in pH", "Bicarbonate buffers acid from the lemon. The pH may still fall, but buffering can make the change smaller."],
];

const actions = ["Add moisture", "Let amylase act", "Add bicarbonate"];
const initial = ["Dry crumbs scatter", "One long starch chain", "Acid lowers pH"];

function BiteDiagram({job, amount}) {
  const t = amount / 100;
  return <svg viewBox="0 0 340 200" role="img" aria-label={amount ? jobs[job][1] : initial[job]}>
    {job === 0 && <>
      <ellipse cx="170" cy="99" rx={82*t} ry={59*t} fill="#73d6ee" opacity=".28"/>
      {Array.from({length: 24}, (_, i) => {
        const a = i * 2.4, r = Math.sqrt(i / 24) * (142 - 83*t);
        return <rect key={i} width="25" height="19" rx={3+6*t} x="-12" y="-9"
          fill={["#ba753b","#f5c887","#d69555"][i%3]}
          transform={`translate(${170+r*Math.cos(a)} ${100+r*.58*Math.sin(a)}) rotate(${i*41})`}/>;
      })}
    </>}
    {job === 1 && Array.from({length: 4}, (_, i) => {
      const y = 100 + (i%2 ? 1 : -1)*49*t;
      return <g key={i} transform={`translate(${38+i*75+ (i-1.5)*8*t} ${y})`}>
        <path d={amount === 0 && i < 3 ? "M0 0H75" : "M0 0H50"} stroke="#b89055" strokeWidth="5"/>
        {[0,25,50].map(x => <circle key={x} cx={x} r="11" fill="#e7c389"/>)}
      </g>;
    })}
    {job === 2 && <>
      <text x="20" y="30" fill="#d8d8d8" fontSize="14">Higher pH</text>
      <path d="M20 50H320 M20 165H320" stroke="#555" strokeDasharray="3 5"/>
      <path d="M20 50H90 Q130 165 280 165" fill="none" stroke="#dc866b" strokeWidth="3" strokeDasharray="6 5"/>
      <path d={`M20 50H90 Q130 ${165-t*83} 280 ${165-t*83}`} fill="none" stroke="#87d6df" strokeWidth="4"/>
      <text x="20" y="188" fill="#d8d8d8" fontSize="14">Lower pH</text>
    </>}
  </svg>;
}

export function BiteCase() {
  const [active, select] = useState(0);
  const [amount, setAmount] = useState(0);
  return <section className="rs-feature" aria-labelledby="saliva-case-title">
    <h2 id="saliva-case-title">Experiment with one bite</h2>
    <p>Choose a job, then move the slider back and forth to see what changes.</p>
    <Switches label="Jobs of saliva" options={jobs.map(([name], index) => [index, name])} value={active}
      choose={index => { select(index); setAmount(0); }}/>
    <div className="saliva-grid saliva-experiment">
      <BiteDiagram job={active} amount={amount}/>
      <div>
        <h3>{amount ? jobs[active][1] : initial[active]}</h3>
        <label>{actions[active]}
          <input type="range" value={amount} onChange={event => setAmount(Number(event.target.value))}/>
        </label>
        <p role="status">{amount ? jobs[active][2] : ["Can the crumbs stick together before the starch breaks down?", "What happens to the links between the gold beads?", "The dashed line shows the pH drop without buffering. Can you make the blue line fall less?"][active]}</p>
        <p className="rs-small">{active === 2 ? "Blue shows pH over time after a sip of lemon juice. The dashed line shows the unbuffered comparison." : "Simplified illustration. Each slider isolates one effect."}</p>
      </div>
    </div>
  </section>;
}

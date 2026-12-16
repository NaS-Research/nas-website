"use client";

import {useId, useRef, useState} from "react";
import Link from "next/link";
import InlineModelPreview from "@/components/anatomy-studio/InlineModelPreview";
import styles from "./AcinusExplorer.module.css";

// Cues are relative to the excerpt starting at 00:40.950 in the NaS film.
const steps = [
  {
    cue: 0, name: "Nerve", title: "A nerve sends the message",
    detail: "When Lina smells the lemon, a nerve ending releases acetylcholine (ACh). It binds to receptors on the tissue side of the acinar cells. The opposite side faces a tiny collecting space, the lumen.",
  },
  {
    cue: 8.84, name: "Calcium", title: "Calcium rises inside the cell",
    detail: "The receptor triggers a rise in calcium in the cell’s interior. Think of calcium as a key. It signals chloride channels on the side facing the lumen to open.",
  },
  {
    cue: 12.06, name: "Chloride", title: "Chloride moves into the lumen",
    detail: "Follow the green path through the open channel. Each chloride ion carries a negative charge into the lumen. That makes the lumen slightly negative relative to the surrounding tissue.",
  },
  {
    cue: 19.62, name: "Sodium", title: "Sodium takes a different path",
    detail: "The electrical difference draws positively charged sodium toward the lumen. Most of it passes through the narrow junction between neighboring cells. Now there’s more salt in the lumen.",
  },
  {
    cue: 22.20, name: "Water", title: "Water follows by osmosis",
    detail: "The extra salt creates an osmotic gradient. Water crosses into the lumen, including through water channels in the cells. This first fluid, primary saliva, flows into the duct.",
  },
];

const acinusView = {target: [0, 0, 0], direction: [0, 0, 1], distance: 3.2};
const predictions = ["Less water", "Same amount", "More water"];

// Keep arrowheads visible when motion is disabled or animations finish.
function Flow({x, from, to, color, active, reduced = false}) {
  const width = reduced ? 1.7 : 3.5;
  return <g transform={`translate(${x} 0)`} fill={color} opacity={reduced ? .58 : 1}>
    <path d={`M0 ${from} V${to + 8}`} stroke={color} strokeWidth={width} opacity={active ? .3 : .75}/>
    {active && <path className={styles.flow} d={`M0 ${from} V${to + 8}`} stroke={color}
      strokeWidth={width} strokeLinecap="round" strokeDasharray="5 13"/>}
    <path d={reduced ? "M-4 9 L0 0 L4 9Z" : "M-7 12 L0 0 L7 12Z"} transform={`translate(0 ${to})`}/>
  </g>;
}

function AcinusDiagram({stage, blocked}) {
  const id = useId();
  const open = stage >= 2 && !blocked;
  const wet = stage === 4;
  const caption = blocked
    ? "The calcium signal remains. Blocking the chloride channel reduces sodium and water entry."
    : steps[stage].detail;
  return <svg viewBox="0 0 440 370" role="img" className={styles.diagram}
    aria-label={"Two acinar cells below the lumen. " + caption}>
    <defs>
      <linearGradient id={id + "cell"} x2="0" y2="1">
        <stop stopColor="#542d35"/><stop offset="1" stopColor="#261d28"/>
      </linearGradient>
      <linearGradient id={id + "fluid"} x2="0" y2="1">
        <stop stopColor="#5fc7eb" stopOpacity=".28"/><stop offset="1" stopColor="#286994" stopOpacity=".44"/>
      </linearGradient>
    </defs>
    <g fontSize="16" textAnchor="middle" fontWeight="500">
      <text x="220" y="30" fill="#f9f3ed" fontSize="18">Acinar lumen</text>
      {wet && <g className={styles.appear}>
        <path d={blocked ? "M22 100 Q120 92 220 101 T418 99 V119 H22Z" : "M22 56 Q120 45 220 57 T418 54 V119 H22Z"}
          fill={`url(#${id}fluid)`}/>
        <text x="220" y="56" fill="#b3e9ff">{blocked ? "Less fluid" : "Primary saliva → duct"}</text>
      </g>}
      {[0, 1].map(side => <g key={side} transform={side ? "translate(440 0) scale(-1 1)" : undefined}>
        <path d="M22 137 Q22 117 44 117 H187 Q209 117 209 137 V272 Q209 293 184 293 H58 Q22 293 22 260Z"
          fill={`url(#${id}cell)`} stroke="#bb7975" strokeWidth="1.6"/>
        <ellipse cx="62" cy="237" rx="22" ry="27" fill="#755076" stroke="#a585a7" opacity=".62"/>
        <circle cx="58" cy="242" r="7" fill="#402f50"/>
        <text transform={side ? "translate(236 0) scale(-1 1)" : undefined}
          x="118" y="278" fill="#eccfcd">Acinar cell</text>
      </g>)}
      <path d="M8 343 H57 Q72 343 88 328 Q130 307 162 333 Q173 347 149 355 H90 Q72 354 57 354 H8"
        fill="#795527" stroke="#f2bb6b" strokeWidth="1.6"/>
      <text x="113" y="348" fill="#fff0ce">Nerve</text>
      <text x="325" y="343" fill="#ccc3c0">Surrounding tissue</text>
      <path d="M100 299 Q110 279 120 299 M137 299 Q147 279 157 299" fill="none" stroke="#ffc372" strokeWidth="4"/>
      {[101, 117, 137, 151].map((x, i) => <circle key={x} cx={x} cy={306 + i % 2 * 7} r="3.6"
        fill="#ffd28b" className={stage === 0 ? styles.release : undefined} style={{animationDelay: i * .12 + "s"}}/>)}
      <text x="77" y="315" fill="#ffd28b">ACh</text>
      {stage >= 1 && <g fill="#f4c5fa" className={styles.appear}>
        <text x="138" y="239" fontSize="20">Ca²⁺ ↑</text>
        {[[112,213],[141,206],[167,217],[175,245],[105,250],[152,254]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="3"/>)}
      </g>}
      <g fill={open ? "#73deba" : "#b99391"}>
        <rect x="104" y="105" width="10" height="24" rx="5"/>
        <rect x="130" y="105" width="10" height="24" rx="5"/>
        {!open && <rect x="110" y="114" width="26" height="6" rx="3"/>}
      </g>
      {stage >= 2 && <g fill="#9bf0c9">
        <text x="122" y="188" fontSize="20">Cl⁻</text>
        <Flow x={122} from={165} to={blocked ? 136 : 77} color="#89ebbd" active={stage === 2}/>
        {blocked && <g fill="#ffc4b2">
          <text x="122" y="89">Blocked</text>
          <path d="M110 105 L134 129 M134 105 L110 129" stroke="#ff9b83" strokeWidth="4"/>
        </g>}
      </g>}
      {stage >= 3 && <g>
        <Flow x={220} from={292} to={80} color="#ffd187" active={stage === 3} reduced={blocked}/>
        <text x="220" y="313" fontSize="19" fill="#ffd187">Na⁺</text>
      </g>}
      {wet && <g>
        <text x="316" y="257" fontSize="20" fill="#9fe2ff">H₂O</text>
        <Flow x={316} from={233} to={79} color="#87deff" active reduced={blocked}/>
      </g>}
    </g>
  </svg>;
}

export default function AcinusExplorer({model, poster}) {
  const [stage, setStage] = useState(0);
  const [prediction, setPrediction] = useState(null);
  const [blocked, setBlocked] = useState(false);
  const audio = useRef(null);

  function followAudio(event) {
    const {currentTime} = event.currentTarget;
    setBlocked(false);
    setStage(steps.reduce((last, step, index) => currentTime >= step.cue ? index : last, 0));
  }

  function inspect(index, block = false) {
    audio.current?.pause();
    setStage(index);
    setBlocked(block);
  }

  return <section className="rs-feature" aria-labelledby="saliva-acinus-title">
    <h2 id="saliva-acinus-title">Build the first drop</h2>
    <p>Start at the nerve below the cells. Play the narration or choose a step to follow the signal up to the lumen, where Lina’s saliva begins.</p>
    <div className={styles.lab}>
      <div>
        <AcinusDiagram stage={stage} blocked={blocked}/>
        <div role="group" aria-label="Acinar secretion stages" className={styles.steps}>
          {steps.map(({name}, index) => <button key={name} type="button" aria-pressed={stage === index}
            onClick={() => inspect(index)}><span>{index + 1}</span>{name}</button>)}
        </div>
        <div className={styles.sound}>
          <label htmlFor="saliva-acinus-audio">Hear how the first drop forms</label>
          <audio id="saliva-acinus-audio" ref={audio} controls preload="none" src="/learn/saliva/acinus-film-excerpt.m4a"
            onPlay={followAudio} onSeeked={followAudio} onTimeUpdate={event => {
              if (!event.currentTarget.paused) followAudio(event);
            }}/>
        </div>
      </div>
      <div>
        <div role="status" aria-atomic="true" className={styles.explanation}>
          <h3>{blocked ? "The signal still arrives" : steps[stage].title}</h3>
          <p>{blocked ? "Calcium rises, but chloride can’t pass through the blocked channel. Less sodium follows, so the osmotic pull is weaker. The thin arrows show reduced flow into the lumen." : steps[stage].detail}</p>
        </div>
        <div className={styles.experiment}>
          <h3>What if the channel is blocked?</h3>
          <p>Keep the nerve signal the same. If you block the chloride channel, how much water will enter the lumen?</p>
          <div className="rs-switches" role="group" aria-label="Predict water movement with a blocked chloride channel">
            {predictions.map((name, index) => <button key={name} type="button" aria-pressed={prediction === index}
              onClick={() => { setPrediction(index); inspect(4, true); }}>{name}</button>)}
          </div>
          <div role="status" aria-atomic="true">
            {prediction !== null && <p>{prediction === 0 ? "Exactly. Blocking the channel means less salt and less water enter." : "Less water enters with the channel blocked. Compare the arrows and the fluid in the lumen."}</p>}
          </div>
          {prediction !== null && stage === 4 && <div aria-hidden="true" className={styles.mobileResult}>
            <AcinusDiagram stage={stage} blocked={blocked}/>
          </div>}
          {prediction !== null && <button type="button" className={styles.compare}
            onClick={() => inspect(4, !blocked)}>{blocked ? "Reopen the channel" : "Block the channel again"}</button>}
        </div>
      </div>
    </div>
    <details className="rs-details">
      <summary>Read the narration</summary>
      <div><p>At the end of a duct, a cluster of cells forms an acinus. Parasympathetic nerves release acetylcholine. That raises calcium inside the acinar cells and opens chloride channels. Chloride moves into the lumen, the tiny space at the center. Sodium follows the electrical gradient, and water follows by osmosis. That makes primary saliva.</p></div>
    </details>
    <details className="rs-details">
      <summary>See the acinus and duct in 3D</summary>
      <div>
        <p>Look for the cluster at the rounded end. The cells surround a narrow space that opens into the duct.</p>
        <InlineModelPreview asset={model} className="saliva-cutaway" guidedView={acinusView}
          poster={<img src={poster} alt="Cutaway of parotid secretory cells and the adjoining duct" width={640} height={480} loading="lazy"/>}/>
        <Link className="rs-link" href="/learn/anatomy?model=parotid-acinus-and-duct-cutaway">Open in Anatomy Studio</Link>
      </div>
    </details>
  </section>;
}

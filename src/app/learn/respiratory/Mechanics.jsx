import {useEffect, useRef, useState} from "react";
import {breathAt, remainingFraction, ventilation} from "./physics.mjs";
import {Switches, Icon, FigureLabel} from "./UI";

// Use the same phase for the rendered model, diaphragm and airflow.
// The 51 Blender poses are the rising half of the symmetric volume curve.
function Chest({art, frame, fraction, direction, still, useStill}) {
  const left = 110 - 13 * fraction;
  const right = 372 + 12 * fraction;
  const apex = 297 + 30 * fraction;
  const edge = 323 + 22 * fraction;
  const imageX = (frame % 8) * 512;
  const imageY = Math.floor(frame / 8) * 512;
  const airflow = direction === "in" ? 1 : -1;
  const diaphragm = `M${left} ${edge}
    C${left+48} ${apex+4} 188 ${apex-4} 240 ${apex+4}
    C282 ${apex-1} ${right-50} ${apex+6} ${right} ${edge+2}`;
  return <svg className="rs-chest" viewBox="0 0 480 390" aria-hidden="true">
    {still ? <image href={art.rest} x="74" y="18" width="332" height="332"/> :
      <svg x="74" y="18" width="332" height="332" overflow="hidden" viewBox={`${imageX} ${imageY} 512 512`}>
        <image href={art.breathing} width="4096" height="3584" onError={useStill}/>
      </svg>}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M240 66V128" stroke="#271418" strokeOpacity=".83" strokeWidth="18"/>
      {direction === "still"
        ? <path d="M235 93h10m-10 8h10" stroke="#ffe5b8" strokeWidth="3"/>
        : [0,1,2].map(i=><path key={i} d="M-5.5 -3 0 3 5.5 -3" stroke="#ffe5b8" strokeWidth="2.9"
            transform={`translate(240 ${76+i*21}) scale(1 ${airflow})`}/>)}
      <path d={diaphragm} stroke="#62452e" strokeWidth="9"/>
      <path d={diaphragm} stroke="#efd195" strokeWidth="5.5"/>
      <path d={`M240 ${apex+13}V354`} stroke="#c1b098" strokeWidth="1.5"/>
    </g>
    <text x="240" y="379" fill="#f7ddac" textAnchor="middle" fontSize="20">Diaphragm</text>
    <text x="240" y="19" fill="#e4dcd4" textAnchor="middle" fontSize="19">Airway</text>
  </svg>;
}

const phases = [[0, "Rest"], [25, "Inhale"], [50, "Full"], [75, "Exhale"], [100, "End"]];
const where = {in:"Inward",out:"Outward",still:"No flow"};
export function Breathing({art, level, activity, update}) {
  const [still, setStill] = useState(!art.breathing);
  const [phase, setPhase] = useState(activity.phase ?? 0);
  const [running, setRunning] = useState(false);
  const at = useRef(phase);
  const updateRef = useRef(update);
  updateRef.current = update;
  const breath = breathAt(phase);
  const isSchool = level === "school";
  const relation = {in:"Lower", out:"Higher", still:"Equal"}[breath.direction];
  const description = breath.direction === "in" ? "The diaphragm contracts and moves down. The lungs expand. Lower pressure inside lets air flow in." :
    breath.direction === "out" ? "The diaphragm relaxes and rises. The lungs spring back, raising the pressure inside and pushing air out." :
      phase === 50 ? "The lungs hold the most air in this breath. Pressure inside has caught up with outside pressure, so air stops moving." :
        "There is still air in the lungs at rest. With equal pressures and an open airway, there is no net flow.";
  function move(n) {
    setRunning(false); setPhase(n); at.current = n; update({phase:n});
  }
  useEffect(() => {
    if (!running) return;
    const origin = performance.now(), first = at.current === 100 ? 0 : at.current;
    let id;
    const tick = now => {
      const n = Math.min(100, first + Math.floor(Math.max(0, now - origin) / 50));
      if (n >= 0 && at.current !== n) {at.current = n; setPhase(n);}
      if (n < 100) id = requestAnimationFrame(tick);
      else {setRunning(false); updateRef.current({phase:100});}
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);
  return <>
    <section className="rs-feature rs-demo" aria-labelledby="rs-breathe-title">
      <FigureLabel number="02">Breathing lab</FigureLabel>
      <h2 id="rs-breathe-title">Move through one breath.</h2>
      <p>Press play, drag the slider or use the arrow keys. Pause at Full and compare the pressure with the start of the breath.</p>
      <div className="rs-demogrid">
        <figure>
          <Chest art={art} {...breath} still={still} useStill={()=>setStill(true)}/>
          <figcaption>One quiet breath, simplified. Movement is exaggerated.
            {still && " The lung image is static. The diaphragm and airflow still follow the controls."}
          </figcaption>
        </figure>
        <div className="rs-readout">
          <p className="rs-eyebrow">{(phase / 20).toFixed(2)} s of 5 s</p>
          <h3>{breath.label}</h3>
          <dl className="rs-measures">
            <div><dt>Airflow</dt><dd>{where[breath.direction]}</dd></div>
            <div><dt>Pressure inside vs. outside</dt><dd>{isSchool ? relation : (breath.pressure > 0 ? "+" : "") + breath.pressure.toFixed(2) + " cm H₂O"}</dd></div>
            <div><dt>{isSchool ? "Lung volume" : "Volume above rest"}</dt><dd>{isSchool ?
              (phase === 50 ? "Fullest" : breath.direction === "still" ? "Resting" : breath.direction === "in" ? "Rising" : "Falling") : breath.volume + " mL"}</dd></div>
          </dl>
          <p className="rs-mechanism" aria-live={running ? "off" : "polite"}>{description}</p>
        </div>
      </div>
      <div className="rs-player">
        <button type="button" aria-label={running ? "Pause breath" : phase === 100 ? "Replay breath" : "Play breath"} onClick={() => running ? move(phase) : setRunning(true)}><Icon name={running ? "pause" : "play"}/></button>
        <input type="range" min="0" max="100" step="1" aria-label="Point in the breath" aria-valuetext={breath.label + ", " + where[breath.direction] + ", pressure " + relation.toLowerCase() + " compared with outside, " + phase + " percent"}
          value={phase} onChange={e => move(Number(e.target.value))} style={{"--v":phase + "%"}}/>
      </div>
      <Switches label="Breathing phase" options={phases} value={phase} choose={move} className="rs-phase"/>
      {!isSchool && <p className="rs-small">In this illustrative cycle, zero means atmospheric pressure. The reading compares alveolar pressure with atmospheric pressure. Pleural pressure is a separate measurement. Volume rises by 500 mL over 2.5 seconds and then returns to baseline.</p>}
    </section>
    {level === "undergraduate" && <Ventilation activity={activity} update={update}/>}
    {level === "graduate" && <TimeConstant activity={activity} update={update}/>}
  </>;
}

function Ventilation({activity, update}) {
  const tidal = activity.tidal ?? 500, rate = 6000 / tidal;
  const {alveolar, dead} = ventilation(tidal, rate);
  return <section className="rs-feature" aria-labelledby="rs-minute">
    <p className="rs-eyebrow">Ventilation experiment</p>
    <h2 id="rs-minute">Keep six liters a minute.</h2>
    <p>Tidal volume is the air moved in one breath. Physiological dead space is the part that does not exchange gas. Here it stays at 150 mL per breath. Pick a breath size and the rate will adjust.</p>
    <div className="rs-experiment">
      <Switches label="Tidal volume" value={tidal} options={[250,300,375,500,600].map(v => [v,v+" mL"])} choose={tidal => update({tidal})} />
      <div aria-live="polite" aria-atomic="true">
        <h3>{tidal} mL × {rate} breaths/min = 6 L/min</h3>
        <div className="rs-volume-bar" aria-hidden="true"><div style={{width: (alveolar/6*100) + "%"}}/></div>
        <div className="rs-numbers"><span>Alveolar ventilation <b>{alveolar.toFixed(1)} L/min</b></span><span>Dead-space ventilation <b>{dead.toFixed(1)} L/min</b></span></div>
        <p>({tidal} − 150) mL × {rate} breaths/min = <strong>{alveolar.toFixed(1)} L/min</strong> for exchange.</p>
      </div>
    </div>
    <p>Compare 500 with 250 mL. More frequent, smaller breaths spend a larger share of each minute ventilating dead space. With carbon dioxide production held constant, lower alveolar ventilation raises steady-state alveolar CO₂ pressure.</p>
  </section>;
}

function TimeConstant({activity, update}) {
  const tau = activity.tau ?? 1, tenths = activity.tenths ?? 10, seconds = tenths / 10;
  const pct = Math.round(100 * remainingFraction(seconds,tau));
  const points = Array.from({length:81},(_,i) => [40 + i * 4.15, 174 - 150 * remainingFraction(i/20,tau)].join(",")).join(" ");
  const x = 40 + 83 * seconds, y = 174 - 150 * remainingFraction(seconds,tau);
  return <section className="rs-feature" aria-labelledby="rs-tau">
    <p className="rs-eyebrow">Passive emptying experiment</p>
    <h2 id="rs-tau">How much is left?</h2>
    <p>In a single passive lung unit, the time constant τ is resistance × compliance. Higher resistance or higher compliance lengthens τ. After one τ, about 37% of the starting volume above equilibrium remains.</p>
    <div className="rs-experiment">
      <Switches label="Time constant" value={tau} choose={tau => update({tau})} options={[[.5,"τ = 0.5 s"],[1,"τ = 1 s"],[2,"τ = 2 s"]]}/>
      <div className="rs-taulab">
        <svg viewBox="0 0 390 215" aria-hidden="true">
          {[0,.5,1].map(p => <g key={p}><path d={"M40 "+(174-p*150)+"H372"} stroke="#464646"/><text x="33" y={179-p*150} fill="#ccc" fontSize="12" textAnchor="end">{100*p}%</text></g>)}
          {[0,1,2,3,4].map(s => <text key={s} x={40+83*s} y="197" fill="#ccc" fontSize="13" textAnchor="middle">{s}s</text>)}
          <polyline points={points} fill="none" stroke="#ebc989" strokeWidth="3"/>
          <path d={"M"+x+" 174V"+y+"H40"} stroke="#f7f5ed" fill="none" strokeDasharray="4 4"/>
          <circle cx={x} cy={y} r="5" fill="white" />
        </svg>
        <div aria-live="polite"><span className="rs-numeric">{pct}%</span>
          <p>of the starting volume above equilibrium remains after {seconds.toFixed(1)} s.</p>
          <p className="rs-small">Fraction remaining = exp(−{seconds.toFixed(1)} / {tau})</p>
        </div>
      </div>
      <label className="rs-slider-label">Expiratory time <strong>{seconds.toFixed(1)} seconds</strong>
        <input type="range" min="5" max="40" value={tenths} aria-valuetext={seconds.toFixed(1) + " seconds"} onChange={e => update({tenths:Number(e.target.value)})} style={{"--v": ((tenths-5)/35*100) + "%"}}/>
      </label>
    </div>
    <p>Shorten expiration while holding τ fixed. If the next inspiration starts before the lung has emptied back to its resting volume, repeated breaths can raise end-expiratory lung volume. This is dynamic hyperinflation.</p>
    <p className="rs-small">This single-compartment model assumes constant resistance and compliance. Real lung regions empty at different rates. Values are for practice only.</p>
  </section>;
}

import {exchangeGas} from "./physics.mjs";
import {FigureLabel, Switches, Away} from "./UI";
import {films, references, watch} from "./course.mjs";

function AirBlood({gas, showValues, image}) {
  const oxygen = gas.symbol === "O₂";
  const hue = oxygen ? "#a9e5fa" : "#ffda91";
  // Original 828 × 612 BioBank cutaway. Only the arrow crosses the wall at (437,448).
  const arrow = oxygen
    ? "M406 380 L465 506 M433 491 L465 506 L474 472"
    : "M465 506 L406 380 M397 414 L406 380 L438 395";
  return <svg viewBox="0 0 828 680" className="rs-blood" aria-hidden="true">
    <image href={image} width="828" height="612"/>
    <g textAnchor="middle" fill="#301c1c" fontWeight="600">
      <text fontSize="42" x="367" y={showValues ? 261 : 287}>Air sac</text>
      {showValues && <text fontSize="36" fontWeight="500" x="367" y="309">{gas.air} mmHg</text>}
    </g>
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M334 466L167 559H81 M544 440L653 547H765" stroke="#180d0e" strokeWidth="9"/>
      <path d="M334 466L167 559H81 M544 440L653 547H765" stroke="#f5d5a4" strokeWidth="4"/>
      <circle cx="334" cy="466" r="8" fill="#f5d5a4" stroke="#180d0e" strokeWidth="4"/>
      <circle cx="544" cy="440" r="8" fill="#f5d5a4" stroke="#180d0e" strokeWidth="4"/>
      <path d={arrow} stroke="#1a1419" strokeWidth="22"/>
      <path d={arrow} stroke={hue} strokeWidth="10"/>
    </g>
    <rect x="273" y="352" width="114" height="66" fill="#191318" rx="22"/>
    <text x="330" y="400" fill={hue} fontSize="45" textAnchor="middle" fontWeight="650">{gas.symbol}</text>
    <g fill="#f7f0e6" fontWeight="550" fontSize="38">
      <text x="40" y="616">Thin wall</text>
      <text x="793" y="605" textAnchor="end">Capillary blood</text>
      {showValues && <text x="793" y="652" textAnchor="end" fontWeight="450" fontSize="36">{gas.blood} mmHg</text>}
    </g>
  </svg>;
}

const units = {
  balanced: [1,1,"Air and blood are matched in this example unit. Both sides can sustain gas exchange."],
  low: [.25,1,"Blood still arrives, but fresh gas delivery has fallen. Local oxygen pressure tends to fall and carbon dioxide pressure to rise. Blood leaving this unit may be less oxygenated."],
  high: [1,.25,"Fresh gas arrives, but few blood cells can pick up oxygen. Some ventilation is wasted. As perfusion approaches zero, this unit behaves like alveolar dead space."],
};

function Match({activity, update}) {
  const unit = activity.unit || "balanced";
  const [air, blood, note] = units[unit];
  return <section className="rs-feature" aria-labelledby="rs-match">
    <p className="rs-eyebrow">Regional ventilation and perfusion</p>
    <h2 id="rs-match">Change one side of the unit.</h2>
    <p>Hold one flow constant and reduce the other to one quarter. These simplified flow units describe just one region.</p>
    <div className="rs-experiment">
      <Switches label="Regional condition" options={[["balanced","Matched"],["low","Less air"],["high","Less blood"]]} value={unit} choose={unit => update({unit})}/>
      <div aria-live="polite" aria-atomic="true">
        <div className="rs-match">
          <div><span>Air delivery</span><i><i style={{width:air*100+"%"}}/></i><b>{air}</b></div>
          <div><span>Blood flow</span><i><i style={{width:blood*100+"%"}}/></i><b>{blood}</b></div>
        </div>
        <h3>V̇A/Q̇ = {air/blood} · {unit === "balanced" ? "Matched" : unit === "low" ? "Low ratio" : "High ratio"}</h3>
        <p>{note}</p>
      </div>
    </div>
  </section>;
}

export function Exchange({art, level, activity, update}) {
  const id = activity.gas || "o2";
  const gas = exchangeGas(id), advanced = level !== "school";
  return <>
    <section className="rs-feature" aria-labelledby="rs-exchange">
      <FigureLabel number="03">At the air–blood barrier</FigureLabel>
      <h2 id="rs-exchange">Follow one gas.</h2>
      <div className="rs-gas-grid">
        <figure>
          <AirBlood image={art.barrier} gas={gas} showValues={advanced}/>
          <figcaption>{advanced ? "Illustrative partial pressures at the start of exchange, at rest near sea level." : "The arrow shows the net movement across the thin wall."}</figcaption>
        </figure>
        <div>
          <Switches label="Select a gas" value={id} options={[["o2","Oxygen"],["co2","Carbon dioxide"]]} choose={gas => update({gas})}/>
          <div className="rs-gas-copy" role="status" aria-live="polite" aria-atomic="true">
            <p className="rs-eyebrow">{gas.name} · {gas.symbol}</p>
            <h3>{gas.from} <span aria-hidden="true">→</span><span className="rs-sr">to</span> {gas.to}</h3>
            {advanced && <p className="rs-reading">Air sac {gas.air} mmHg · Incoming blood {gas.blood} mmHg<br/>Driving difference {Math.abs(gas.air-gas.blood)} mmHg</p>}
            <p>{id === "o2"
              ? "Oxygen passes through the thin wall into the blood. Most attaches to hemoglobin, a protein in red blood cells. The blood returns to the heart and travels to the body."
              : "Blood brings carbon dioxide from working cells. Carbon dioxide crosses into the air sac and leaves through the airways on the next breath out."}</p>
          </div>
        </div>
      </div>
      <div className="rs-note"><h3>{advanced ? "Flow can stop while diffusion continues." : "Two separate jobs"}</h3>
        <p>{advanced ? "The pressures that move air through airways can equalize while oxygen and carbon dioxide still have partial-pressure gradients across the membrane. Each gas diffuses independently. Gradient size alone cannot compare their transfer rates." :
          "Breathing moves air through tubes. Diffusion is the movement of individual gas molecules across the wall. Blood and air stay on separate sides."}</p>
      </div>
    </section>
    {level === "graduate" && <Match activity={activity} update={update}/>}
    {level !== "school" && <div className="rs-related">
      <div><h3>From small airways to COPD</h3>
        <p>In chronic obstructive pulmonary disease (COPD), mucus and airway-wall thickening can narrow bronchioles. In emphysema, damage to the walls between alveoli reduces the exchange surface and weakens elastic recoil.</p>
        <Away href={references.copd[2]}>Read the NHLBI COPD overview</Away>
      </div>
      <div><h3>From a tight airway to asthma</h3>
        <p>A change in smooth muscle tone can alter airflow quickly. Inflammation and swelling can persist even as the airway opens.</p>
        <Away href={references.asthma[2]}>Read the NHLBI asthma overview</Away>
      </div>
    </div>}
  </>;
}

export function DiseaseLinks() {
  return <section className="rs-feature" aria-labelledby="rs-disease">
    <p className="rs-eyebrow">Further study · NaS</p>
    <h2 id="rs-disease">One airway, two questions.</h2>
    <p>Which change affects airflow now? Which process may still be active after symptoms ease? Use the two asthma films to compare mechanisms in a teaching setting.</p>
    <div className="rs-related">
      <div><h3>Recognize the roles</h3><p>Notice how a single inhaler can serve more than one role in a prescribed plan.</p><Away href={watch(films.asthma1)}>{films.asthma1.title}</Away></div>
      <div><h3>Separate relief and control</h3><p>Compare a change in airway muscle tone with the slower control of inflammation.</p><Away href={watch(films.asthma2)}>{films.asthma2.title}</Away></div>
    </div>
  </section>;
}

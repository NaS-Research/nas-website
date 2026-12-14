import {useState} from "react";
import {Icon} from "./UI";

const setNames = [
  "Airways and breathing mechanics",
  "Airflow and lung volumes",
  "Gas exchange and transport",
  "Blood gases and acid–base",
  "Control of breathing",
];

export default function StudyCards({initialSet = 0}) {
  const [sets, setSets] = useState(null);
  const [status, setStatus] = useState("idle");
  const [set, selectSet] = useState(initialSet);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const cards = sets?.[set];
  const card = cards?.[index];

  async function loadCards() {
    setStatus("loading");
    try {
      const {default: bank} = await import("./study-cards.json");
      setSets(bank);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  function move(next) {
    setRevealed(false);
    setIndex(next);
  }

  return <details className="rs-details rs-study-cards"
    onToggle={event => { if (event.currentTarget.open && status === "idle") loadCards(); }}>
    <summary>Respiratory flashcards</summary>
    <div>
      {(status === "idle" || status === "loading") && <p role="status">Loading flashcards…</p>}
      {status === "error" && <div role="status">
        <p>Flashcards couldn’t load.</p>
        <button type="button" className="rs-link" onClick={loadCards}>Try again</button>
      </div>}
      {card && <>
        <label className="rs-card-select">
          <span>Study set</span>
          <select value={set} onChange={event => {selectSet(Number(event.target.value)); move(0);}}>
            {setNames.map((name, number) => <option key={name} value={number}>{name} · {sets[number].length}</option>)}
          </select>
        </label>
        <div className="rs-card-face" aria-live="polite">
          <p className="rs-small">Card {index + 1} of {cards.length}</p>
          <p className="rs-card-text">{card.front}</p>
          {revealed && <div className="rs-card-answer">
            <strong>Answer</strong>
            <p className="rs-card-text">{card.back}</p>
          </div>}
        </div>
        <div className="rs-inline">
          <button type="button" className="rs-link" disabled={index === 0} onClick={() => move(index - 1)}><Icon name="back"/> Previous</button>
          <button type="button" className="rs-outline" onClick={() => setRevealed(value => !value)}>{revealed ? "Hide answer" : "Show answer"}</button>
          <button type="button" className="rs-link" disabled={index + 1 === cards.length} onClick={() => move(index + 1)}>Next card <Icon/></button>
        </div>
      </>}
    </div>
  </details>;
}

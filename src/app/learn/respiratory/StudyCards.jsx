import {useState} from "react";
import {Icon} from "./UI";
import {sections, sectionTitles} from "./catalog.mjs";
import studyCards from "./study-cards.json";

export default function StudyCards({section}) {
  const [set, selectSet] = useState(sections[0]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const cards = studyCards[section ?? set];
  const card = cards[index];

  function move(next) {
    setRevealed(false);
    setIndex(next);
  }

  return <details className="rs-details rs-study-cards">
    <summary>{section ? "Flashcards for this lesson" : "Respiratory flashcards"}</summary>
    <div>
      {!section && <label className="rs-card-select">
        <span>Lesson</span>
        <select value={set} onChange={event => {selectSet(event.target.value); move(0);}}>
          {sections.map((id, number) => <option key={id} value={id}>{sectionTitles[number]} · {studyCards[id].length} cards</option>)}
        </select>
      </label>}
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
    </div>
  </details>;
}

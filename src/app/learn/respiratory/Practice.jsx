import ContextualText, {contextualParts} from "@/components/clinical-library/ContextualText";
import {feedbackLinks} from "@/lib/clinical-relations/study-links.mjs";
import {landmarks, references} from "./course.mjs";
import {useRef, useState} from "react";
import {recallMatches} from "./on-site-questions.mjs";
import {anatomyLessons} from "../../../data/anatomyLessons.js";
import {Away, Icon, LessonNumber} from "./UI";
import {sectionTitles, sections} from "./catalog.mjs";
import {checkState} from "./progress.mjs";

const acinusQuestionMarkers = {
  "identify-bronchiole": landmarks[3],
  "identify-alveolus": landmarks[4],
};

function Check({question: q, feedbackParts, number, track, answer, acinus, allowRetry}) {
  const snapshot = track.practices[q.id];
  const choice = snapshot?.answers[q.id], submitted = snapshot?.submitted;
  const right = choice === q.answer;
  const marker = acinusQuestionMarkers[q.id];
  const [response, setResponse] = useState("");
  const [ordered, setOrdered] = useState([]);
  const recall = q.kind === "recall";
  const sequence = q.kind === "order";
  const ready = recall ? Boolean(response.trim()) : sequence ? ordered.length === q.steps.length : choice !== undefined;
  const ref = useRef(null), feedback = useRef(null);
  function retry() {
    setResponse("");
    setOrdered([]);
    answer(q, null);
    requestAnimationFrame(() => ref.current?.querySelector("input, .rs-order button")?.focus());
  }
  function check(e) {
    e.preventDefault();
    if (!ready || submitted) return;
    let result = choice;
    if (recall) result = recallMatches(response, q.accepted) ? 0 : 1;
    if (sequence) result = ordered.every((step, index) => step === q.correct[index]) ? 0 : 1;
    answer(q, result, true);
    requestAnimationFrame(() => feedback.current?.focus({preventScroll:false}));
  }
  return <form ref={ref} className="rs-question" data-question={q.id} onSubmit={check}>
    <p className="rs-question-number">Question {number}</p>
    {q.context && <p className="rs-context">{q.context}</p>}
    <fieldset>
      <legend>{q.question}</legend>
      {marker && acinus && <figure className="rs-question-model">
        <img src={acinus.image} width={960} height={720} loading="lazy" alt={q.imageDescription}/>
        <span className="rs-question-marker" aria-hidden="true" style={{left: marker.x + "%", top: marker.y + "%"}}/>
      </figure>}
      {recall && !submitted && <label className="rs-recall">
        <span>Your answer</span>
        <input value={response} onChange={event => setResponse(event.target.value)} autoComplete="off" spellCheck={false} maxLength={100}/>
      </label>}
      {sequence && !submitted && <div className="rs-order">
        <p className="rs-small">Select each step in order.</p>
        <div className="rs-order-options">{q.steps.map((step, index) => {
          const position = ordered.indexOf(index);
          return <button key={step} type="button" aria-disabled={position >= 0}
            onClick={() => setOrdered(current => current.includes(index) ? current : [...current, index])}>
            <span className="rs-order-number" aria-hidden={position < 0}>{position >= 0 ? position + 1 : ""}</span>
            {step}
          </button>;
        })}</div>
        {ordered.length > 0 && <button type="button" className="rs-link" onClick={() => setOrdered([])}>Reset order</button>}
      </div>}
      {!recall && !sequence && <div className="rs-answers">
        {q.choices.map((text, i) => {
          const mark = submitted ? i === q.answer ? "correct" : choice === i ? "wrong" : "" : "";
          return <label key={text} data-answer={mark} data-selected={choice === i}>
            <input type="radio" name={q.id} value={i} checked={choice === i} disabled={submitted} onChange={() => answer(q,i)}/>
            <span>{text}{mark && <strong>{mark === "correct" ? (choice === i ? "Your answer · Correct" : "Correct answer") : "Your answer · Review"}</strong>}</span>
          </label>;
        })}
      </div>}
    </fieldset>
    {!submitted ? <button type="submit" className="rs-button" disabled={!ready}>Check answer <Icon name="arrow" size={16}/></button> :
      <div className="rs-feedback" role="status" tabIndex={-1} ref={feedback}>
        <h3>{right ? "That’s right." : "Look at the mechanism."}</h3>
        {!right && q.why[choice] && <p>{q.why[choice]}</p>}
        {recall && <p><strong>Answer</strong> {q.accepted[0]}</p>}
        {sequence && <ol className="rs-plain-route">{q.correct.map(index => <li key={index}>{q.steps[index]}</li>)}</ol>}
        <p>{feedbackParts ? <ContextualText parts={feedbackParts}/> : q.rationale}</p>
        {q.id === "asthma-004" && <p>Relaxing airway smooth muscle can widen the lumen quickly. Inflammation involves the airway wall and can persist even while the person feels relief.</p>}
        {(allowRetry || q.reviewHref) && <div className="rs-inline">
          {allowRetry && <button className="rs-link" onClick={retry} type="button"><Icon name="rotate" size={15}/>Try again</button>}
          {q.reviewHref && <Away href={references[q.origin === "Asthma practice" ? "asthma" : "copd"][2]}>Explore the condition at NHLBI</Away>}
        </div>}
      </div>}
  </form>;
}

export function Practice({modulePath, questions, track, answer, isCase, debrief, acinus, allowRetry = true, summary}) {
  const used = new Set();
  return <section className="rs-practice" id="rs-practice" tabIndex={-1} aria-labelledby="rs-check-title">
    <h2 id="rs-check-title">{isCase ? "Work through the case." : "Check your understanding."}</h2>
    {isCase && <p className="rs-small">A fictional situation for learning. These questions don’t give individual medical advice.</p>}
    {summary}
    {questions.map((question,i) => {
      const links = feedbackLinks(modulePath, question.id, track.practices[question.id]?.submitted);
      const parts = links && contextualParts(question.rationale, "explanation", used, undefined, links);
      return <Check key={question.id} question={question} feedbackParts={parts} number={i+1} track={track} answer={answer} acinus={acinus} allowRetry={allowRetry}/>;
    })}
    {isCase && questions.every(q => track.practices[q.id]?.submitted) && <aside className="rs-note" aria-label="Case explanation">
      <h3>{debrief[0]}</h3><p>{debrief[1]}</p>
    </aside>}
  </section>;
}

const lungsGuide = anatomyLessons.find(lesson => lesson.id === "lungs");

export function Review({
  track, questions, course, go, repeat, lessonSections = sections, lessonTitles = sectionTitles,
  title = "Your breath in review.", showLungsRecap = true, summary,
  restartLabel = "Start a fresh practice set",
  restartDescription = "Clear your practice answers and start again. Your bookmark and visited lessons are kept.",
  restartButton = "Clear these answers and restart",
}) {
  const all = Object.values(questions).flat(), result = checkState(track, all);
  const remaining = result.total - result.reviewed;
  const review = lessonSections.find(s => questions[s].some(q => !track.practices[q.id]?.submitted))
    || lessonSections.find(s => questions[s].some(q => track.practices[q.id].answers[q.id] !== q.answer));
  return <section className="rs-review">
    <h1 tabIndex={-1}>{title}</h1>
    <p className="rs-lead">{course.takeaway}</p>
    {summary}
    <div className="rs-review-line" data-module-reading>
      <div><strong>{result.reviewed} of {result.total}</strong><span>Answers checked</span></div>
      <div><strong>{result.correct}</strong><span>Correct on last check</span></div>
      <div><strong>{remaining}</strong><span>Still to check</span></div>
    </div>
    <div className="rs-outcomes">{lessonSections.map((s,i) => {
      const counts = checkState(track, questions[s]);
      return <button key={s} onClick={() => go(s,{focusCheck:true})}>
        <LessonNumber className="rs-section-no" index={i} total={lessonSections.length}/><span><strong>{lessonTitles[i]}</strong><small>{course.objectives[i]}</small></span>
        <span className="rs-detail">{counts.correct} correct · {counts.reviewed}/{counts.total} checked</span><Icon/>
      </button>;
    })}</div>
    <div className="rs-inline">
      {review && <button className="rs-button" onClick={() => go(review, {focusCheck:true})}>{remaining ? "Continue practice" : "Revisit an answer"}<Icon/></button>}
      <button className="rs-link" onClick={() => go(null)}>Return to overview <Icon/></button>
    </div>
    {showLungsRecap && <details className="rs-details rs-recap">
      <summary>Can you explain a breath in three steps?</summary>
      <div>
        <p className="rs-small">From the NaS body atlas · Lungs</p>
        <ol className="rs-plain-route">{lungsGuide.steps.map(([name,copy])=>
          <li key={name}><strong>{name}</strong><p>{copy}</p></li>)}</ol>
        <Away href={lungsGuide.source}>How the Lungs Work · NHLBI</Away>
      </div>
    </details>}
    <details className="rs-details"><summary>{restartLabel}</summary>
      <div><p>{restartDescription}</p>
        <button className="rs-outline" onClick={repeat}>{restartButton}</button></div>
    </details>
  </section>;
}

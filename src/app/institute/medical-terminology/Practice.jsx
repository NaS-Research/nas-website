
'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './terminology.module.css';

export default function Practice({terms,practice,onReview}) {
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState([]);
  const heading = useRef(null);
  const navigated = useRef(false);
  const finished = index === practice.length;
  const item = practice[index];
  const selected = answers[index];
  const correct = answers.filter((answer,i) => answer === practice[i].answer).length;
  useEffect(() => {if (navigated.current) heading.current?.focus();},[index]);
  const move = (next) => {navigated.current = true; setIndex(next);};
  return <div className={styles.detail}>
    <h2 ref={heading} tabIndex={-1} className={styles.browseHeading}>
      {finished ? 'Practice complete' : 'Question ' + (index+1) + ' of ' + practice.length}
    </h2>
    {finished ? <>
      <p className={styles.meaning}>{correct} of {practice.length} correct.</p>
      <ul className={styles.practiceReview}>
        {practice.map((question,i) => <li key={question.term}>
          <strong>{question.question}</strong>
          <p>{answers[i] === question.answer ? 'Correct. ' : 'Review this one. '}{question.explanation}</p>
          <button type="button" className={styles.control} onClick={() => onReview(question.term)}>Review {terms.find(item=>item.id===question.term)?.term}</button>
        </li>)}
      </ul>
    </> : <>
      <fieldset className={styles.quiz}>
        <legend>{item.question}</legend>
        <div className={styles.options}>
        {item.choices.map((choice,i) => <button type="button" className={styles.control} key={choice}
          aria-pressed={selected === i} aria-disabled={selected !== undefined}
          onClick={() => setAnswers((previous) => previous[index] === undefined ? [...previous,i] : previous)}>{choice}</button>)}
        </div>
        <p role="status" className={styles.practiceFeedback}>{selected === undefined ? '' :
          (selected === item.answer ? 'Correct. ' : 'Not quite. ') + item.explanation}</p>
      </fieldset>
    </>}
    <div className={styles.options}>
      {!finished && <button type="button" className={styles.control} disabled={selected === undefined}
        onClick={() => move(index+1)}>{index+1 === practice.length ? 'See results' : 'Next question'}</button>}
      <button type="button" className={styles.control} onClick={() => {setAnswers([]);move(0);if(index===0)heading.current?.focus();}}>
        {finished ? 'Practice again' : 'Restart practice'}
      </button>
    </div>
  </div>;
}

'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useMember} from '@/components/member/MemberProvider';
import {clinicalSegments, definitions, dictionaryLink, studioLinks} from './clinicalTerms.mjs';
import './clinical-text.css';

function Definition({term, onDismiss}) {
  const {name, explanation, source, readMore} = definitions[term];
  const dictionary = dictionaryLink(useMember(), term);
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  // Close synchronously so a delayed native close event cannot dismiss the
  // next definition when moving quickly between terms in the same sentence.
  function close() {
    ref.current.close();
    onDismiss();
  }
  return <dialog ref={ref} className="clinical-definition" aria-labelledby={id}
    aria-describedby={id+'-description'} onCancel={event=>{event.preventDefault();close();}}
    onClick={event=>{if(event.target===event.currentTarget) close();}}>
    <div>
      <h2 id={id}>{name}</h2>
      <p id={id+'-description'}>{explanation}</p>
      {dictionary && <a href={dictionary}>Medical Terminology · {readMore}</a>}
      <div className="clinical-definition__actions">
        <a href={source}>Clinical source</a>
        <button type="button" onClick={close}>Close</button>
      </div>
    </div>
  </dialog>;
}

export default function ClinicalText({text, passage}) {
  const [term,setTerm] = useState(null);
  return <>
    {clinicalSegments(text,passage).map(({text:label,key})=>{
      if (!key) return label;
      if (studioLinks[key]) return <a className="clinical-word" key={key}
        href={studioLinks[key]} aria-label={label+' in 3D Studio'}>{label}</a>;
      return <button className="clinical-word" key={key} type="button" aria-haspopup="dialog"
        aria-label={label+' — definition'} onClick={()=>setTerm(key)}>{label}</button>;
    })}
    {term && createPortal(<Definition key={term} term={term} onDismiss={()=>setTerm(null)}/>,document.body)}
  </>;
}

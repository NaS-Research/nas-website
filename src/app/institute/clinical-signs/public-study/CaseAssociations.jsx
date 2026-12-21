"use client";

import ClinicalText from '@/components/clinical-library/ClinicalText';
import {useId, useRef, useState} from 'react';
import {normalizeSearch} from '@/lib/site-search/engine.mjs';
import '@/components/research/publication-artwork.css';

function matches(item, words) {
  const names = [item.name, ...(item.aliases ?? [])];
  return names.some(name => {
    const nameWords = normalizeSearch(name).split(' ');
    return words.every(word => nameWords.some(candidate => candidate.startsWith(word)));
  });
}

function RelatedList({items}) {
  return <ul>{items.map(({name, detail, href, badge, passage}) => (
    <li key={name}>
      {href ? <a className="case-related-link" href={href}><strong>{name}</strong></a> : <strong>{name}</strong>}
      {badge && <small className="case-related-type">{badge}</small>}
      {detail && <p>{passage ? <ClinicalText text={detail} passage={passage}/> : detail}</p>}
    </li>
  ))}</ul>;
}

export default function CaseAssociations({associatedConditions, medicationTriggers}) {
  const [query, setQuery] = useState('');
  const input = useRef(null);
  const id = useId();
  const allConditions = associatedConditions ?? [];
  const allMedications = medicationTriggers?.items ?? [];
  if (!allConditions.length && !allMedications.length) return null;

  const normalized = normalizeSearch(query);
  const filtering = Boolean(query.trim());
  const words = normalized ? normalized.split(' ') : [];
  const conditions = filtering ? allConditions.filter(item => words.length && matches(item, words)) : allConditions;
  const medications = filtering ? allMedications.filter(item => words.length && matches(item, words)) : allMedications;
  const total = conditions.length + medications.length;
  function clear() {
    setQuery('');
    input.current?.focus();
  }

  return <div className="case-associations-panel">
    <form role="search" aria-label="Search medications or conditions"
      className="research-toolbar--minimal case-associations-search" onSubmit={event => event.preventDefault()}>
      <div className="research-search">
        <span aria-hidden="true">⌕</span>
        <label className="sr" htmlFor={id}>Search medications or conditions</label>
        <input ref={input} type="search" id={id} value={query} maxLength={120}
          onChange={event => setQuery(event.target.value)} placeholder="Search medications or conditions"
          aria-controls={id + '-results'} onKeyDown={event => {
            if (event.key === 'Escape' && query && !event.nativeEvent.isComposing) {
              event.preventDefault();
              clear();
            }
          }} />
        {query && <button type="button" aria-label="Clear search" onClick={clear}>Clear</button>}
      </div>
    </form>
    <p role="status" className={filtering && !total ? 'case-associations-empty' : 'sr'}>
      {filtering ? total ? `${total} ${total === 1 ? 'match' : 'matches'}` : 'No matches in this list' : ''}
    </p>
    <div className="case-associations" id={id + '-results'}>
      {!!conditions.length && <section>
        <h2>Associated conditions</h2>
        <RelatedList items={conditions} />
      </section>}
      {!!medications.length && <section>
        <h2>{medicationTriggers.heading}</h2>
        <p>{medicationTriggers.note}</p>
        <RelatedList items={filtering ? medications : medications.slice(0, 5)} />
        {!filtering && medications.length > 5 && <details className="hives-more">
          <summary>See all {medications.length} examples</summary>
          <RelatedList items={medications.slice(5)} />
        </details>}
      </section>}
    </div>
  </div>;
}

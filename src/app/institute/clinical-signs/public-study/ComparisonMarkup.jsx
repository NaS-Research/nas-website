'use client';

import {useId, useState} from 'react';
import CaseAssociations from './CaseAssociations';
import HivesOrbit from './HivesOrbit';

export default function ComparisonMarkup({example, backHref}) {
  const {views, model} = example.media;
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState(false);
  const group = useId();
  const sources = [...new Map([
    ...example.sources,
    ...example.associatedConditions.map(item => item.source),
    ...example.medicationTriggers.items.map(item => item.source),
  ].map(source => [source.href, source])).values()];

  return <article className="study-frame hives-case" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header className="hives-intro">
      <p className="hives-kicker">Skin · Clinical sign</p>
      <h1>{example.title}</h1>
      <p className="lede">{example.definition}</p>
    </header>
    <div className="hives-grid">
      <figure className="hives-viewer" aria-label="Forearm comparison">
        <fieldset className="hives-toggle" data-selected={selected}>
          <legend className="sr">Choose a forearm view</legend>
          {views.map((view, i) => <label key={view.id}>
            <input name={group} type="radio" checked={selected === i} value={view.id}
              onChange={() => setSelected(i)}/>
            <span>{view.label}</span>
          </label>)}
        </fieldset>
        <div className="hives-stage">
          {failed ? <div className="hives-failure">
            <p role="status">The 3D forearm could not load. Check your connection and WebGL support.</p>
            <button type="button" onClick={() => setFailed(false)}>Try again</button>
          </div> : <HivesOrbit model={model} affected={selected === 1} onUnavailable={() => setFailed(true)} />}
          {!failed && <span className="hives-help" aria-hidden="true">Drag to turn</span>}
        </div>
        <figcaption className="sr" role="status">{views[selected].alt}</figcaption>
      </figure>
      <section className="hives-notes" aria-labelledby="hives-look">
        <h2 id="hives-look">What to look for</h2>
        <p>{example.whatToNotice}</p>
        <p>{example.color}</p>
        <h3>Medication context</h3>
        <p>{example.context}</p>
      </section>
    </div>
    <CaseAssociations associatedConditions={example.associatedConditions}
      medicationTriggers={example.medicationTriggers} />
    <details className="hives-references">
      <summary>Clinical sources</summary>
      <ul>
        {sources.map(source => <li key={source.href}>
          <a className="hives-source" href={source.href} rel="noreferrer">{source.label}</a>
        </li>)}
      </ul>
    </details>
  </article>;
}

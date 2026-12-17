'use client';

import {useId, useState} from 'react';
import CaseAssociations from './CaseAssociations';
import HivesOrbit from './HivesOrbit';

export default function ComparisonMarkup({example, backHref}) {
  const {views, model} = example.media;
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState(false);
  const group = useId();

  return <article className="study-frame hives-case" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header>
      <p className="hives-kicker">Skin · Clinical sign{process.env.NODE_ENV === 'development' && ' · Revision 3 · Light 01'}</p>
      <h1>{example.title}</h1>
      <p className="lede">{example.definition}</p>
    </header>
    <div className="hives-grid">
      <figure className="hives-viewer" aria-label="Forearm comparison">
        <fieldset className="hives-toggle">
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
        </div>
        <figcaption>
          <span className="sr" role="status">{views[selected].alt}</span>
          {!failed && <span className="hives-help">Drag or use arrow keys to rotate. Press Home to reset.</span>}
        </figcaption>
      </figure>
      <div className="hives-notes">
        <h2>What to look for</h2>
        <p>{example.whatToNotice}</p>
        <p>{example.color}</p>
        <h2>Medication context</h2>
        <p>{example.context}</p>
        <p className="hives-disclaimer">Educational illustration only. This comparison cannot establish a diagnosis.</p>
        <h2>Clinical sources</h2>
        {example.sources.map(source => <a className="hives-source" key={source.href}
          href={source.href} rel="noreferrer">{source.label}</a>)}
      </div>
    </div>
    <CaseAssociations associatedConditions={example.associatedConditions}
      medicationTriggers={example.medicationTriggers} />
  </article>;
}

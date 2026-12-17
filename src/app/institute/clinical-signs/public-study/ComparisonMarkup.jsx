'use client';

import {useEffect, useId, useRef, useState} from 'react';
import CaseAssociations from './CaseAssociations';
import dynamic from 'next/dynamic';

const HivesOrbit = dynamic(() => import('./HivesOrbit'), {ssr: false});

export default function ComparisonMarkup({example, backHref}) {
  const {views, model} = example.media;
  const [selected, setSelected] = useState(0);
  const [images, setImages] = useState('loading');
  const [mode, setMode] = useState('matched');
  const group = useId();
  const stage = useRef(null);
  const modeButton = useRef(null);
  const orbit = mode === 'orbit';

  useEffect(() => {
    let mounted = true;
    const pair = Array.from(stage.current.querySelectorAll('img'));
    Promise.all(pair.map(img => img.decode())).then(
      () => { if (mounted) setImages('ready'); },
      () => { if (mounted) setImages('failed'); }
    );
    return () => { mounted = false; };
  }, []);

  return <article className="study-frame hives-case" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header>
      <p className="hives-kicker">Skin · Clinical sign{process.env.NODE_ENV === 'development' && ' · Revision 3 · Light 01'}</p>
      <h1>{example.title}</h1>
      <p className="lede">{example.definition}</p>
    </header>
    <div className="hives-grid">
      <figure className="hives-viewer" aria-label="Forearm comparison">
        <fieldset className="hives-toggle" disabled={images !== 'ready' && !orbit}>
          <legend className="sr">Choose a forearm view</legend>
          {views.map((view, i) => <label key={view.id}>
            <input name={group} type="radio" checked={selected === i} value={view.id}
              onChange={() => setSelected(i)}/>
            <span>{view.label}</span>
          </label>)}
        </fieldset>
        <div className="hives-stage" ref={stage}>
          {views.map((view, i) => <img key={view.id} src={view.asset} alt={view.alt}
            width="1280" height="1440" hidden={selected !== i} draggable="false"/>)}
          {orbit && <HivesOrbit model={model} affected={selected === 1}
            onUnavailable={() => { setMode('failed'); modeButton.current?.focus(); }}/>}
        </div>
        <figcaption>
          <span role="status">{views[selected].label}</span>
          <button type="button" className="hives-mode" ref={modeButton}
            aria-pressed={orbit} onClick={() => setMode(orbit ? 'matched' : 'orbit')}>
            {orbit ? 'Return to matched views' : 'Explore in 3D'}
          </button>
          {orbit && <span className="hives-help">Drag or use arrow keys to rotate. Press Home to reset.</span>}
          {mode === 'failed' && <span role="status">3D is unavailable. The matched views remain open.</span>}
          {images === 'failed' && !orbit && <span role="status">A view could not load. Reload the page to try again.</span>}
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

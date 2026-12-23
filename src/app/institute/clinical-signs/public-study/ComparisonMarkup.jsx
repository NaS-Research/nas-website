'use client';

import ClinicalText from '@/components/clinical-library/ClinicalText';
import Image from 'next/image';
import {useCallback, useId, useRef, useState} from 'react';
import CaseAssociations from './CaseAssociations';
import FootOrbit from './FootOrbit';
import HivesOrbit from './HivesOrbit';

export default function ComparisonMarkup({example, backHref}) {
  const annotate = (text,passage) => example.id==='peripheral-edema' ? <ClinicalText text={text} passage={passage}/> : text;
  const {views, model, angles, width, height, frontWidth = width, frontHeight = height, subject = 'forearm'} = example.media;
  const [angle, setAngle] = useState(0);
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState(false);
  const [rotate, setRotate] = useState(false);
  const fallback = useCallback(() => {
    setRotate(false);
    setFailed(true);
  }, []);
  const group = useId();
  const skinDetail = useRef(null);
  // A 3D view inherits the exact slot and starting direction of its illustration.
  const aspectRatio = angle === 1 ? frontWidth + " / " + frontHeight : width + " / " + height;
  const sources = [...new Map([
    ...example.sources,
    ...example.associatedConditions.map(item => item.source),
    ...example.medicationTriggers.items.map(item => item.source),
  ].map(source => [source.href, source])).values()];

  return <article className="study-frame hives-case" data-example={example.id}>
    <a className="hives-back" href={backHref}>← Back to Clinical Signs</a>
    <header className="hives-intro">
      <p className="hives-kicker">{example.region} · Clinical sign</p>
      <h1>{example.title}</h1>
      <p className="lede">{annotate(example.definition,'swelling')}</p>
    </header>
    <div className="hives-grid">
      <figure className="hives-viewer" aria-label={example.title + " comparison"}>
        <fieldset className="hives-toggle" data-selected={selected}>
          <legend className="sr">Choose a view of the {subject}</legend>
          {views.map((view, i) => <label key={view.id}>
            <input name={group} type="radio" checked={selected === i} value={view.id}
              onChange={() => setSelected(i)}/>
            <span>{view.label}</span>
          </label>)}
        </fieldset>
        {angles ? <>
          <div className="paired-illustrations" data-orbit={rotate} style={{aspectRatio}}>
            {views.map((view, i) => [view.asset, view.front, view.side].map((asset, j) =>
              <Image key={asset} width={j === 1 ? frontWidth : width} height={j === 1 ? frontHeight : height}
                ref={i === 0 && j === 1 ? skinDetail : undefined} src={asset} unoptimized loading="eager"
                alt="" aria-hidden="true" data-visible={!rotate && selected === i && angle === j}/>))}
            {views.map((view,i) => {
              const poster = view.orbitPosters[angle];
              return <Image key={poster} src={poster} fill unoptimized loading="eager" fetchPriority="low"
                alt="" aria-hidden="true" data-visible={rotate && selected === i}/>;
            })}
            {rotate && <FootOrbit skinDetail={skinDetail} model={model} affected={selected===1}
              angle={angle} onUnavailable={fallback}/>}
          </div>
          <fieldset className="hives-toggle foot-views" data-selected={rotate ? angles.length : angle}>
            <legend className="sr">Foot illustration or model view</legend>
            {angles.map((name, j) => <label key={name}>
              <input type="radio" name={group + '-angle'} checked={!rotate && angle === j}
                value={name} onChange={() => {setRotate(false);setAngle(j);}}/>
              <span>{name}</span>
            </label>)}
            <label>
              <input type="radio" name={group + '-angle'} checked={rotate}
                value="3D" onChange={()=>{setFailed(false);setRotate(true);}}/>
              <span>3D</span>
            </label>
          </fieldset>
          {failed && <p className="foot-fallback" role="status">3D is unavailable. You can still compare the illustrations.</p>}
        </> : <div className="hives-stage">
          {failed ? <div className="hives-failure">
            <p role="status">The 3D forearm could not load. Check your connection and WebGL support.</p>
            <button type="button" onClick={() => setFailed(false)}>Try again</button>
          </div> : <HivesOrbit model={model} affected={selected === 1} onUnavailable={() => setFailed(true)} />}
          {!failed && <span className="hives-help" aria-hidden="true">Drag to turn</span>}
        </div>}
        <figcaption className="sr" role="status">{angles && (rotate ? 'Interactive 3D view. ' : angles[angle] + ' view. ')}{views[selected].alt}</figcaption>
      </figure>
      <section className="hives-notes" aria-labelledby="hives-look">
        <h2 id="hives-look">What to look for</h2>
        <p>{annotate(example.whatToNotice,'edema-observation')}</p>
        <p>{annotate(example.color,'pressure')}</p>
        <h3>{example.contextHeading ?? 'Medication context'}</h3>
        <p>{annotate(example.context,'urgent')}</p>
      </section>
    </div>
    <CaseAssociations associatedConditions={example.associatedConditions}
      medicationTriggers={example.medicationTriggers} />
    <details className="hives-references">
      <summary>Clinical sources</summary>
      {example.credit && <p className="foot-credit">{example.credit}</p>}
      <ul>
        {sources.map(source => <li key={source.href}>
          <a className="hives-source" href={source.href} rel="noreferrer">{source.label}</a>
        </li>)}
      </ul>
    </details>
  </article>;
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useId, useRef, useState} from 'react';
import {watchDailyModel} from '@/lib/anatomy-studio/model-of-the-day.mjs';
import InlineModelPreview from '@/components/anatomy-studio/InlineModelPreview';

export default function InstituteModelExplorer({models, initialModel}) {
  const [model, setModel] = useState(initialModel);

  useEffect(() => watchDailyModel(models, 'institute', setModel), [models]);

  return model && <ModelExplorer key={model.id} model={model}/>;
}

function ModelExplorer({model: {asset, description, category, regions, image, alt, href}}) {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [isRotating, setIsRotating] = useState(false);
  const idleTimer = useRef(null);
  const detailsId = useId();
  const region = regions.find(item => item.id === selectedRegion);

  useEffect(() => () => clearTimeout(idleTimer.current), []);

  function trackRotation(event) {
    if (event.pointerType !== 'mouse' || !(event.buttons & 1) || event.target.tagName !== 'CANVAS') return;
    setIsRotating(true);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIsRotating(false), 500);
  }

  function toggleRegion(id) {
    setSelectedRegion(current => current === id ? null : id);
  }

  return (
    <div className="workspace-studio-feature__explorer" data-model={asset.id}>
      <figure className="workspace-studio-feature__figure" onPointerMoveCapture={trackRotation}>
        <InlineModelPreview className="workspace-studio-feature__art" asset={asset}
          poster={<Image src={image} alt={alt} fill sizes="(max-width: 740px) 100vw, 60vw" style={{objectFit:'contain'}} unoptimized/>}
          exploration={{regions, selectedRegion, onSelectRegion: toggleRegion}}/>
        <figcaption className="workspace-studio-feature__hint" data-rotating={isRotating}>Drag to rotate{regions.length > 0 && ' · Select a marker to explore'}</figcaption>
      </figure>
      <div className="workspace-studio-feature__details">
        <p className="workspace-studio-feature__eyebrow">{category}</p>
        <div className="workspace-studio-feature__region" id={detailsId} aria-live="polite" aria-atomic="true">
          <h3>{region?.label ?? asset.label}</h3>
          <p>{region?.description ?? description}</p>
          {!region && <Link href={href} prefetch={false}>Open in 3D Studio</Link>}
          {region && <a href={region.sourceURL} target="_blank" rel="noreferrer">
            {region.sourceLabel} <span aria-hidden="true">↗</span>
          </a>}
        </div>
        {regions.length > 0 && <div className="workspace-studio-feature__landmarks">
          <p className="workspace-studio-feature__eyebrow" id={detailsId + '-label'}>Explore a landmark</p>
          <div className="workspace-studio-feature__controls" role="group" aria-labelledby={detailsId + '-label'}>
            {regions.map(item => (
              <button type="button" key={item.id} aria-pressed={selectedRegion === item.id}
                aria-controls={detailsId} onClick={() => toggleRegion(item.id)}>
                <span className="workspace-studio-feature__dot" aria-hidden="true"/>
                {item.label}
                <span className="workspace-studio-feature__chevron" aria-hidden="true">›</span>
              </button>
            ))}
          </div>
        </div>}
      </div>
    </div>
  );
}

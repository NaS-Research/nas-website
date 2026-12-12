'use client';

import {useEffect, useId, useRef, useState} from 'react';
import Link from 'next/link';
import InlineModelPreview from '@/components/anatomy-studio/InlineModelPreview';

export default function InstituteLungExplorer({asset, poster, regions}) {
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
    <div className="workspace-studio-feature__explorer">
      <figure className="workspace-studio-feature__figure" onPointerMoveCapture={trackRotation}>
        <InlineModelPreview className="workspace-studio-feature__art" asset={asset} poster={poster}
          exploration={{regions, selectedRegion, onSelectRegion: toggleRegion}}/>
        <figcaption className="workspace-studio-feature__hint" data-rotating={isRotating}>Drag to rotate · Select a marker to explore</figcaption>
      </figure>
      <div className="workspace-studio-feature__details">
        <p className="workspace-studio-feature__eyebrow">Lung anatomy</p>
        <div className="workspace-studio-feature__region" id={detailsId} aria-live="polite" aria-atomic="true">
          <h3>{region?.label ?? asset.label}</h3>
          <p>{region?.description ?? asset.studioInfo.description}</p>
          {region && <a href={region.sourceURL} target="_blank" rel="noreferrer">
            {region.sourceLabel} <span aria-hidden="true">↗</span>
          </a>}
        </div>
        <div className="workspace-studio-feature__landmarks">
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
        </div>
        <Link className="workspace-studio-feature__open" href={`/learn/anatomy?model=${asset.id}`}>
          Open in Anatomy Studio <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  );
}

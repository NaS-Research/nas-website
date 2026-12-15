'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import InlineModelPreview from '@/components/anatomy-studio/InlineModelPreview';
import { instituteSignInHref } from '@/lib/auth/institute-access.mjs';
import { reserveGuestModel, STUDIO_GUEST_LIMIT } from '@/lib/anatomy-studio/guest-preview.mjs';

const storageKey = 'nas-studio-guest-models';

export default function GuestStudioPreview({ models, requestedModel }) {
  const knownModels = useMemo(() => new Map(models.map(model => [model.id, model])), [models]);
  const [choice, setChoice] = useState(requestedModel ?? '');
  const [active, setActive] = useState(null);
  const [locked, setLocked] = useState(null);
  const [used, setUsed] = useState(null);
  const fallback = useRef([]);
  const prompt = useRef(null);

  const openModel = useCallback(id => {
    let viewed = fallback.current;
    try {
      const saved = window.localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) viewed = [...parsed, ...viewed];
    } catch { /* Keep a count in memory when browser storage is unavailable. */ }
    const result = reserveGuestModel(viewed, id, knownModels);
    fallback.current = result.models;
    setUsed(result.models.length);

    if (result.status === 'unknown') return;
    if (result.status === 'limit') {
      setLocked(knownModels.get(id));
      return;
    }
    try { window.localStorage.setItem(storageKey, JSON.stringify(result.models)); } catch {}
    setActive(knownModels.get(id));
    setLocked(null);
  }, [knownModels]);

  useEffect(() => {
    setChoice(requestedModel ?? '');
    openModel(requestedModel);
  }, [openModel, requestedModel]);

  useEffect(() => {
    if (locked) prompt.current?.focus({ preventScroll: true });
  }, [locked]);

  const next = locked ? '/learn/anatomy?model=' + encodeURIComponent(locked.id) : null;

  return <>
    <form className="guest-studio__picker" onSubmit={event => {
      event.preventDefault();
      openModel(choice);
    }}>
      <label htmlFor="guest-studio-model">Choose a model</label>
      <div className="guest-studio__controls">
        <select id="guest-studio-model" value={choice} onChange={event => setChoice(event.target.value)} required>
          <option value="" disabled>Select a model</option>
          {models.map(model => <option key={model.id} value={model.id}>{model.label}</option>)}
        </select>
        <button type="submit">Open model</button>
      </div>
      <p role="status">{used !== null && `${used} of ${STUDIO_GUEST_LIMIT} models explored`}</p>
    </form>

    {locked && <section className="guest-studio__notice" data-artwork={Boolean(locked.poster)} aria-labelledby="guest-studio-access">
      <div className="guest-studio__notice-copy">
        <p className="guest-studio__eyebrow">Guest preview complete</p>
        <h2 id="guest-studio-access" tabIndex={-1} ref={prompt}>Keep exploring in 3D.</h2>
        <p>Sign in or create an account to open <strong>{locked.label}</strong> and explore the full model library.</p>
        <div className="guest-studio__actions">
          <Link href={instituteSignInHref(next, 'signup')}>Create an account <span aria-hidden="true">→</span></Link>
          <Link href={instituteSignInHref(next)}>Sign in</Link>
        </div>
      </div>
      {locked.poster && <div className="guest-studio__artwork" aria-hidden="true">
        <Image src={locked.poster} alt="" fill sizes="(max-width: 640px) 100vw, 320px"/>
      </div>}
    </section>}

    {active && !locked && <section aria-labelledby="guest-studio-active">
      <h2 id="guest-studio-active">{active.label}</h2>
      <InlineModelPreview enableZoom key={active.id} asset={active.asset} className="guest-studio__viewport"
        poster={active.poster && <Image src={active.poster} alt={active.label} fill sizes="(max-width: 760px) 100vw, 760px"/>}/>
      <p>{active.description}</p>
    </section>}
  </>;
}

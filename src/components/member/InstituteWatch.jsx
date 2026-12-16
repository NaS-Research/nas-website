'use client';

import Image from 'next/image';
import Link from 'next/link';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import {FaYoutube} from 'react-icons/fa';
import {useEffect, useId, useMemo, useRef, useState} from 'react';
import {learningChannelUrl, videoWatchUrl} from '@/data/learningVideos';
import {formatWatchDuration, instituteWatchProgramming} from '@/lib/instituteWatchProgramming.mjs';
import {watchChicagoDay} from '@/lib/anatomy-studio/model-of-the-day.mjs';
import './institute-watch.css';

// Match the homepage research rail’s 22 CSS pixels per second.
const rollPixelsPerSecond = 22;
const thumbnail = id => `https://i.ytimg.com/vi/${id}/hq720.jpg`;

const guestWatchHref = instituteSignInHref('/learn/watch');
const embedOrigin = 'https://www.youtube-nocookie.com';

function FeaturedPlayer({feature}) {
  const frame = useRef(null);
  const widgetId = useId();
  const url = new URL('/embed/' + feature.id, embedOrigin);
  url.search = new URLSearchParams({
    autoplay: '1', mute: '1', loop: '1', playlist: feature.id, playsinline: '1',
    rel: '0', cc_load_policy: '3', enablejsapi: '1', origin: window.location.origin,
  }).toString();

  useEffect(() => {
    const player = frame.current;
    const target = player.contentWindow;
    if (!target) return;
    const post = message => target.postMessage(JSON.stringify({...message, id: widgetId, channel: 'widget'}), embedOrigin);
    const command = (func, args = []) => post({event: 'command', func, args});
    let initialized = false;
    function defaults(event) {
      if (event.origin !== embedOrigin || event.source !== target || typeof event.data !== 'string') return;
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      if (initialized || message?.id !== widgetId || !['initialDelivery', 'onReady'].includes(message.event)) return;
      initialized = true;
      command('mute');
      command('unloadModule', ['captions']);
      dispose();
    }
    function connect() { post({event: 'listening'}); }
    function dispose() {
      clearTimeout(deadline);
      clearInterval(handshake);
      window.removeEventListener('message', defaults);
      player.removeEventListener('load', connect);
    }
    const handshake = setInterval(connect, 200);
    const deadline = setTimeout(dispose, 8000);
    window.addEventListener('message', defaults);
    player.addEventListener('load', connect);
    connect();
    return dispose;
  }, [feature.id, widgetId]);

  return <iframe ref={frame} src={url.href} title={feature.title}
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>;
}

function FilmBatch({films, repeat = false, batchRef, guestPreview = false}) {
  return (
    <ul ref={batchRef} className={repeat ? 'institute-watch__batch institute-watch__batch--repeat' : 'institute-watch__batch'}
      aria-label={repeat ? undefined : 'Featured videos'} aria-hidden={repeat || undefined}>
      {films.map(video => {
        const metadata = [video.playlistTitle, formatWatchDuration(video.duration)].filter(Boolean);
        return (
          <li key={video.id}>
            <a href={guestPreview ? guestWatchHref : videoWatchUrl(video.id)} target={guestPreview ? undefined : '_blank'} rel={guestPreview ? undefined : 'noopener noreferrer'}
              tabIndex={repeat ? -1 : undefined}>
              <div className="institute-watch__thumbnail">
                <Image src={thumbnail(video.id)} fill alt="" draggable={false}
                  sizes="(max-width: 640px) 76vw, (max-width: 1050px) 41vw, 36vw"/>
              </div>
              <h4>{video.title}</h4>
              {metadata.length > 0 && <p>{metadata.join(' · ')}</p>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default function InstituteWatch({feature: initialFeature, films: initialFilms, staticPreview = false, guestPreview = false}) {
  const [rotationDate, setRotationDate] = useState(null);
  useEffect(() => watchChicagoDay(setRotationDate), []);

  const {feature, films} = useMemo(() => {
    const initial = {feature: initialFeature, films: initialFilms};
    if (!rotationDate || !initialFeature) return initial;
    const next = instituteWatchProgramming([initialFeature, ...initialFilms], rotationDate);
    return next.feature.id === initialFeature.id ? initial : next;
  }, [initialFeature, initialFilms, rotationDate]);

  const [reducedMotion, setReducedMotion] = useState(true);
  const [approached, setApproached] = useState(false);
  const [requested, setRequested] = useState(false);
  const stage = useRef(null);
  const firstBatch = useRef(null);
  const [batchWidth, setBatchWidth] = useState(0);
  const canRoll = !staticPreview && Boolean(feature) && films.length >= 3;

  useEffect(() => {
    if (!canRoll) return;
    const batch = firstBatch.current;
    const measure = () => setBatchWidth(batch.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(batch, {box: 'border-box'});
    return () => observer.disconnect();
  }, [canRoll]);

  useEffect(() => {
    if (staticPreview || !feature) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(preference.matches);
    updateMotion();
    preference.addEventListener('change', updateMotion);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setApproached(true);
      observer.disconnect();
    });
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', updateMotion);
    };
  }, [staticPreview, feature]);

  if (!feature) return null;
  const playing = !staticPreview && (requested || (approached && !reducedMotion));

  return (
    <section className="institute-watch" aria-labelledby="workspace-watch">
      <header className="institute-watch__header">
        <div>
          <p className="institute-watch__label">NaS on YouTube</p>
          <h2 id="workspace-watch">See how the body works.</h2>
          <p className="institute-watch__description">Explore anatomy, physiology, and how medicines work.</p>
        </div>
        {guestPreview ? <Link className="institute-watch__channel" href={guestWatchHref}>Explore Watch</Link> : <a className="institute-watch__channel" href={learningChannelUrl} target="_blank" rel="noopener noreferrer">
          <span className="institute-watch__youtube-mark" aria-hidden="true"><FaYoutube focusable="false"/></span>
          <span>View YouTube channel</span>
          <span className="institute-watch__external" aria-hidden="true">↗</span>
        </a>}
      </header>

      <div ref={stage} className="institute-watch__stage">
        {playing ? <FeaturedPlayer key={feature.id} feature={feature}/> : <>
          <Image src={thumbnail(feature.id)} fill alt="" sizes="100vw"/>
          {guestPreview && <Link href={guestWatchHref} className="institute-watch__play">Watch {feature.title}</Link>}
          {!staticPreview && <button type="button" className="institute-watch__play"
            onClick={() => setRequested(true)} aria-label={`Play ${feature.title}`}>
            <span aria-hidden="true">▶</span> Play video
          </button>}
        </>}
      </div>

      {films.length > 0 && <div className="institute-watch__related" aria-label="Featured videos">
        <div className="institute-watch__rail">
          <div className="institute-watch__track" data-moving={canRoll && batchWidth > 0}
            style={{'--watch-roll-time': `${batchWidth / rollPixelsPerSecond}s`}}>
            <FilmBatch films={films} batchRef={firstBatch} guestPreview={guestPreview}/>
            {canRoll && <FilmBatch films={films} repeat/>}
          </div>
        </div>
      </div>}
    </section>
  );
}

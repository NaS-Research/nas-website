'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import {learningChannelUrl, videoWatchUrl} from '@/data/learningVideos';
import {formatWatchDuration} from '@/lib/instituteWatchProgramming.mjs';
import './institute-watch.css';

// Match the homepage research rail’s 22 CSS pixels per second.
const rollPixelsPerSecond = 22;
const thumbnail = id => `https://i.ytimg.com/vi/${id}/hq720.jpg`;

function FilmBatch({films, repeat = false, batchRef}) {
  return (
    <ul ref={batchRef} className={repeat ? 'institute-watch__batch institute-watch__batch--repeat' : 'institute-watch__batch'}
      aria-label={repeat ? undefined : 'Featured videos'} aria-hidden={repeat || undefined}>
      {films.map(video => {
        const metadata = [video.playlistTitle, formatWatchDuration(video.duration)].filter(Boolean);
        return (
          <li key={video.id}>
            <a href={videoWatchUrl(video.id)} target="_blank" rel="noopener noreferrer"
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

export default function InstituteWatch({feature, films, staticPreview = false}) {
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
  const playerUrl = `https://www.youtube-nocookie.com/embed/${feature.id}?autoplay=1&mute=1&loop=1&playlist=${feature.id}&playsinline=1&rel=0&cc_load_policy=3`;

  return (
    <section className="institute-watch" aria-labelledby="workspace-watch">
      <header className="institute-watch__header">
        <div>
          <p className="institute-watch__label">NaS on YouTube</p>
          <h2 id="workspace-watch">See how the body works.</h2>
          <p className="institute-watch__description">Explore anatomy, physiology, and how medicines work.</p>
        </div>
        <a href={learningChannelUrl} target="_blank" rel="noopener noreferrer">
          Visit our YouTube channel <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div ref={stage} className="institute-watch__stage">
        {playing ? <iframe src={playerUrl} title={feature.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <>
          <Image src={thumbnail(feature.id)} fill alt="" sizes="100vw"/>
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
            <FilmBatch films={films} batchRef={firstBatch}/>
            {canRoll && <FilmBatch films={films} repeat/>}
          </div>
        </div>
      </div>}
    </section>
  );
}

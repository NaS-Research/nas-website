'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import {learningChannelUrl, videoWatchUrl} from '@/data/learningVideos';
import useWorkspaceRail from './useWorkspaceRail';
import './institute-watch.css';

const railId = 'institute-watch-films';
const thumbnail = id => `https://i.ytimg.com/vi/${id}/hq720.jpg`;

function Chevron({previous = false}) {
  return <svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 16 16">
    <path d={previous ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'}/>
  </svg>;
}

export default function InstituteWatch({videos, staticPreview = false}) {
  const [feature, ...films] = videos;
  const [reducedMotion, setReducedMotion] = useState(true);
  const [stageVisible, setStageVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(false);
  const [requested, setRequested] = useState(false);
  const [railPaused, setRailPaused] = useState(false);
  const stage = useRef(null);
  const railGroup = useRef(null);
  const {track, position, scrollable, move, onKeyDown, revealFocusedCard} = useWorkspaceRail(films.length > 0, films.length);

  useEffect(() => {
    if (staticPreview || !feature) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setDocumentVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    preference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    const observer = new IntersectionObserver(([entry]) => {
      setStageVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setRequested(false);
    }, {rootMargin:'0px 0px -15% 0px'});
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [staticPreview, feature]);

  useEffect(() => {
    if (staticPreview || reducedMotion || railPaused || !scrollable || !documentVisible) return;
    const rail = track.current;
    const row = railGroup.current;
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry.isIntersecting) return;
      timer = setInterval(() => {
        if (row.matches(':hover, :focus-within')) return;
        if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1) {
          rail.scrollTo({left:0});
        } else {
          const step = rail.firstElementChild.getBoundingClientRect().width
            + (parseFloat(getComputedStyle(rail).columnGap) || 0);
          rail.scrollBy({left:step});
        }
      }, 6500);
    });
    observer.observe(rail);
    return () => { clearInterval(timer); observer.disconnect(); };
  }, [staticPreview, reducedMotion, railPaused, scrollable, documentVisible, track]);

  if (!feature) return null;
  const playing = !staticPreview && documentVisible && (requested || (stageVisible && !reducedMotion));
  const featureUrl = videoWatchUrl(feature.id);
  const playerUrl = `https://www.youtube-nocookie.com/embed/${feature.id}?autoplay=1&mute=${requested ? 0 : 1}&playsinline=1&rel=0`;

  return (
    <section className="institute-watch" aria-labelledby="workspace-watch">
      <header className="institute-watch__header">
        <div>
          <h2 id="workspace-watch">NaS on YouTube</h2>
          <p>Watch NaS explainers on anatomy, physiology, and pharmacology.</p>
        </div>
        <a href={learningChannelUrl} target="_blank" rel="noopener noreferrer">
          Visit our YouTube channel <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div ref={stage} className="institute-watch__stage">
        {playing ? <iframe src={playerUrl} title={feature.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <>
          <Image src={thumbnail(feature.id)} fill alt="" sizes="(max-width: 760px) 100vw, 1100px"/>
          {!staticPreview && <button type="button" className="institute-watch__play"
            onClick={() => setRequested(true)} aria-label={`Play ${feature.title}`}>
            <span aria-hidden="true">▶</span> Play video
          </button>}
        </>}
      </div>
      <div className="institute-watch__caption">
        <h3>{feature.title}</h3>
        <a href={featureUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube <span aria-hidden="true">↗</span></a>
      </div>

      {films.length > 0 && <div ref={railGroup} className="institute-watch__related">
        <div className="institute-watch__rail-heading">
          <h3 id="institute-watch-featured">Featured videos</h3>
          {scrollable && <div className="institute-watch__controls">
            {!reducedMotion && <button type="button" className="institute-watch__motion"
              onClick={() => setRailPaused(paused => !paused)}>
              {railPaused ? 'Resume scrolling' : 'Pause scrolling'}
            </button>}
            <button type="button" aria-label="Previous featured video" aria-controls={railId}
              aria-disabled={!position.previous} onClick={() => move(-1)}><Chevron previous/></button>
            <button type="button" aria-label="Next featured video" aria-controls={railId}
              aria-disabled={!position.next} onClick={() => move(1)}><Chevron/></button>
          </div>}
        </div>
        <ul ref={track} id={railId} className="institute-watch__rail" aria-labelledby="institute-watch-featured"
          tabIndex={scrollable ? 0 : undefined} onKeyDown={onKeyDown}>
          {films.map(video => <li key={video.id}>
            <a href={videoWatchUrl(video.id)} target="_blank" rel="noopener noreferrer"
              onFocus={revealFocusedCard}>
              <div className="institute-watch__thumbnail">
                <Image src={thumbnail(video.id)} fill alt=""
                  sizes="(max-width: 640px) 77vw, (max-width: 960px) 45vw, 31vw"/>
                {video.duration && <span className="institute-watch__duration">{video.duration}</span>}
              </div>
              <h4>{video.title}</h4>
              <p>{video.subject}</p>
            </a>
          </li>)}
        </ul>
      </div>}
    </section>
  );
}

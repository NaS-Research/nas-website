"use client";

import {useEffect, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ArtworkFilm from '@/components/research/ArtworkFilm';

export default function HeroSection({slides}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = activeIndex % Math.max(slides.length, 1);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotionAllowed(!preference.matches && !document.hidden);
    update();
    preference.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      preference.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || !motionAllowed || paused || hovered || focused) return;
    const timer = window.setTimeout(() => setActiveIndex((active + 1) % slides.length), 5000);
    return () => window.clearTimeout(timer);
  }, [active, slides.length, motionAllowed, paused, hovered, focused]);

  if (!slides.length) return null;

  return <section className="home-mark-hero home-carousel" role="region"
    aria-roledescription={slides.length > 1 ? 'carousel' : undefined} aria-label="Featured NaS Research"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
    }}>
    <div className="home-carousel__stage" aria-live="off">
      {slides.map((slide, index) => {
        const shown = index === active;
        return <div key={slide.id} className={`home-carousel__layer${shown ? ' home-carousel__layer--active' : ''}`}
          aria-hidden={!shown} inert={!shown}>
          <div className={index === 1 && slide.cover ? 'home-carousel__slide home-carousel__slide--reversed' : 'home-carousel__slide'}>
            <div className="home-carousel__copy">
              <p className="home-mark-hero__eyebrow">{slide.eyebrow}</p>
              <h1>{slide.title}</h1>
              {slide.summary && <p className="home-carousel__summary">{slide.summary}</p>}
              <div className="home-mark-hero__actions" aria-label={`Explore ${slide.title}`}>
                <Link className="home-mark-hero__action--primary" href={slide.primary.href} prefetch={false}>
                  {slide.primary.label} <span aria-hidden="true">↗</span>
                </Link>
                {slide.secondary && <Link href={slide.secondary.href} prefetch={false}>
                  {slide.secondary.label} <span aria-hidden="true">↗</span>
                </Link>}
              </div>
            </div>
            {slide.cover && <div className="home-carousel__visual">
              <figure className={`home-carousel__cover${slide.cover.contain ? ' home-carousel__cover--contain' : ''}`}>
                <Image src={slide.cover.poster} alt={slide.cover.alt} fill
                  sizes="(max-width: 767px) 92vw, 52vw" unoptimized={slide.cover.optimized || slide.cover.poster?.startsWith("https://d2jscton1nmbq9.cloudfront.net/public-media/")} preload />
                {shown && slides.length > 1 && motionAllowed && !paused && slide.cover.film &&
                  <ArtworkFilm src={slide.cover.film} poster={slide.cover.poster} alt="" />}
              </figure>
            </div>}
          </div>
        </div>;
      })}
    </div>
    {slides.length > 1 &&
      <div className="home-carousel__controls" aria-label="Featured article controls">
        {slides.map((slide, index) => {
          const selected = index === active;
          const action = selected && motionAllowed ? (paused ? 'Resume motion' : 'Stop motion') : '';
          return <button key={slide.id} type="button"
            className={`home-carousel__dot${selected ? ' home-carousel__dot--active' : ''}`}
            onClick={() => {
              if (selected && motionAllowed) setPaused(value => !value);
              else setActiveIndex(index);
            }}
            title={action || slide.title}
            aria-label={`Show slide ${index + 1}: ${slide.title}${action ? '. ' + action : ''}`}
            aria-current={selected ? 'true' : undefined} />;
        })}
      </div>}
    <a className="home-mark-hero__scroll" href="#next-section">
      Discover NaS <span aria-hidden="true">↓</span>
    </a>
  </section>;
}

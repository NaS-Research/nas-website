"use client";

import { useEffect, useRef, useState } from "react";

const orbit = "/research/3d-studio/octopus-orbit-4k-v1.mp4";

export default function StudioAnnouncementHero({ poster }) {
  const videoRef = useRef(null);
  const manuallyPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const hero = video.closest(".publication-hero");
    const readingSurface = hero.parentElement.querySelector("[data-article-reading-surface]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;

    function update() {
      frame = 0;
      const reduced = reducedMotion.matches;
      const bounds = hero.getBoundingClientRect();
      const remaining = readingSurface.getBoundingClientRect().top - bounds.top;
      const progress = Math.max(0, Math.min(1, 1 - remaining / bounds.height));
      hero.style.setProperty("--studio-hero-darkness", reduced ? "0" : progress.toFixed(3));

      const showing = !reduced && progress < 0.99;
      if (showing === visible) return;
      visible = showing;
      if (!showing) {
        video.pause();
      } else if (!manuallyPaused.current) {
        if (!video.hasAttribute("src")) video.src = orbit;
        video.muted = true;
        video.play().catch(() => {});
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    reducedMotion.addEventListener("change", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      reducedMotion.removeEventListener("change", scheduleUpdate);
      window.cancelAnimationFrame(frame);
      hero.style.removeProperty("--studio-hero-darkness");
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    manuallyPaused.current = !video.paused;
    if (manuallyPaused.current) video.pause();
    else video.play().catch(() => {});
  }

  return <>
    <div className="publication-immersive-image" aria-hidden="true">
      <video
        ref={videoRef}
        className="studio-announcement-hero__video"
        poster={poster}
        preload="none"
        loop
        muted
        playsInline
        onCanPlay={() => setReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
    </div>
    <div className="publication-immersive-shade" aria-hidden="true" />
    {ready && <button type="button" className="studio-announcement-hero__pause" onClick={togglePlayback}>
      {playing ? "Pause video" : "Play video"}
    </button>}
    <div className="studio-announcement-hero__fade" aria-hidden="true" />
  </>;
}

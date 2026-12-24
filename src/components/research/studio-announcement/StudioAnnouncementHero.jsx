"use client";

import { useEffect, useRef } from "react";

const nativeOrbit = "https://d2jscton1nmbq9.cloudfront.net/public-media/5e643cb146e12b20d49d2ea348f1ea737ef7ac27c99beb730ff1f2818db09e9f/web.mp4";
const compatibleOrbit = "https://d2jscton1nmbq9.cloudfront.net/public-media/b334b08cd0bf318b4354b42be8432878742fc690f886e8c4c86e14e083654a1f/web.mp4";

export default function StudioAnnouncementHero({ poster }) {
  const videoRef = useRef(null);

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
      } else {
        if (!video.hasAttribute("src")) {
          video.src = video.canPlayType('video/mp4; codecs="avc1.64003C"') ? nativeOrbit : compatibleOrbit;
        }
        video.muted = true;
        video.play().catch(() => {});
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function tryCompatibleOrbit() {
      if (video.getAttribute("src") !== nativeOrbit) return;
      video.src = compatibleOrbit;
      if (visible) video.play().catch(() => {});
    }

    video.addEventListener("error", tryCompatibleOrbit);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    reducedMotion.addEventListener("change", scheduleUpdate);
    scheduleUpdate();

    return () => {
      video.removeEventListener("error", tryCompatibleOrbit);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      reducedMotion.removeEventListener("change", scheduleUpdate);
      window.cancelAnimationFrame(frame);
      hero.style.removeProperty("--studio-hero-darkness");
      video.pause();
    };
  }, []);

  return <>
    <div className="studio-announcement-hero__media" aria-hidden="true">
      <video
        ref={videoRef}
        className="studio-announcement-hero__video"
        poster={poster}
        preload="none"
        loop
        muted
        playsInline
      />
    </div>
    <div className="studio-announcement-hero__fade" aria-hidden="true" />
  </>;
}

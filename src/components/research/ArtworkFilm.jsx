"use client";

import { useEffect, useRef, useState } from "react";

export default function ArtworkFilm({ src, poster, alt, showControl = false, adaptivePreview = false }) {
  const videoRef = useRef(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedData = window.matchMedia("(prefers-reduced-data: reduce)");
    const connection = navigator.connection;
    let visible = false, timer = 0, failed = false;
    const limited = () => adaptivePreview && (reducedData.matches || connection?.saveData
      || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType)
      || (connection?.downlink > 0 && connection.downlink < 3));
    const canPlay = () => !failed && visible && !document.hidden && !reducedMotion.matches && !limited() && !paused
      && (!adaptivePreview || video.clientWidth >= 208);
    const play = () => {
      timer = 0;
      if (!canPlay()) return;
      if (!video.getAttribute("src")) video.src = src;
      video.play().catch(() => {});
    };
    const showPoster = () => { if (video.getAttribute("src")) { video.removeAttribute("src"); video.load(); } };
    const mediaError = () => { failed = true; showPoster(); };
    const update = () => {
      if (timer) { window.clearTimeout(timer); timer = 0; }
      if (canPlay()) {
        if (adaptivePreview && !video.getAttribute("src")) timer = window.setTimeout(play, 540);
        else play();
      } else {
        video.pause();
        if (reducedMotion.matches || limited() || (adaptivePreview && video.clientWidth < 208)) showPoster();
      }
    };
    const threshold = adaptivePreview ? .42 : .1;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && (!adaptivePreview || entry.intersectionRatio >= threshold);
      update();
    }, { threshold });
    observer.observe(video);
    const resize = adaptivePreview ? new ResizeObserver(update) : null;
    resize?.observe(video);
    if (adaptivePreview) {
      reducedData.addEventListener("change", update);
      connection?.addEventListener?.("change", update);
      video.addEventListener("error", mediaError);
    }
    reducedMotion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      resize?.disconnect();
      reducedData.removeEventListener("change", update);
      connection?.removeEventListener?.("change", update);
      video.removeEventListener("error", mediaError);
      reducedMotion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, [src, paused, adaptivePreview]);
  return <>
    <video ref={videoRef} poster={poster} loop muted playsInline preload="none" aria-hidden={alt ? undefined : true} aria-label={alt || undefined} />
    {showControl && <button type="button" className="artwork-film-control" onClick={() => setPaused(!paused)} aria-label={paused ? "Play animation" : "Pause animation"}><span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span></button>}
  </>;
}

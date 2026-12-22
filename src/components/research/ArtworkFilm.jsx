"use client";

import { useEffect, useRef, useState } from "react";
import "./publication-artwork.css";

export default function ArtworkFilm({ src, poster, alt, showControl = false, adaptivePreview = false }) {
  const videoRef = useRef(null);
  const playNow = useRef(null);
  const [paused, setPaused] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const intent = useRef({paused:false,blocked:false,failed:false});
  useEffect(() => {
    const video = videoRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedData = window.matchMedia("(prefers-reduced-data: reduce)");
    const connection = navigator.connection;
    let visible = false, timer = 0, active = true;
    intent.current.failed = false;
    intent.current.blocked = false;
    setFailed(false);
    setBlocked(false);
    video.defaultMuted = true;
    video.muted = true;
    const limited = () => adaptivePreview && (reducedData.matches || connection?.saveData
      || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType)
      || (connection?.downlink > 0 && connection.downlink < 3));
    const canPlay = () => !intent.current.failed && !intent.current.blocked && visible && !document.hidden && !reducedMotion.matches && !limited() && !intent.current.paused
      && (!adaptivePreview || video.clientWidth >= 208);
    const play = () => {
      timer = 0;
      if (!canPlay()) return;
      if (!video.getAttribute("src")) video.src = src;
      video.play().catch(error => {
        if (active && canPlay() && error.name !== "AbortError") {
          intent.current.blocked = true;
          showPoster();
          setBlocked(true);
        }
      });
    };
    const showPoster = () => {
      if (video.getAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    };
    const mediaError = () => { intent.current.failed = true; setFailed(true); showPoster(); };
    const update = () => {
      if (timer) { window.clearTimeout(timer); timer = 0; }
      if (canPlay()) {
        if (adaptivePreview && !video.getAttribute("src")) timer = window.setTimeout(play, 540);
        else play();
      } else {
        video.pause();
        if (intent.current.blocked || reducedMotion.matches || limited() || (adaptivePreview && video.clientWidth < 208)) showPoster();
      }
    };
    playNow.current = update;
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
    }
    video.addEventListener("error", mediaError);
    reducedMotion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      active = false;
      playNow.current = null;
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
  }, [src, adaptivePreview]);

  const playIntent = paused || blocked;
  function toggle() {
    intent.current.paused = !playIntent;
    intent.current.blocked = false;
    setBlocked(false);
    setPaused(!playIntent);
    playNow.current?.();
  }
  return <>
    <video ref={videoRef} poster={poster} loop muted playsInline preload="none" aria-hidden={alt ? undefined : true} aria-label={alt || undefined} />
    {showControl && !failed && <button type="button" className="artwork-film-control" onClick={toggle}
      aria-label={playIntent ? "Play animation" : "Pause animation"}><span aria-hidden="true">{playIntent ? "▶" : "Ⅱ"}</span></button>}
  </>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import "./workspace-preview-film.css";

const compactFilm = "https://d2jscton1nmbq9.cloudfront.net/public-media/a87d9dd2853499e0c810502c6b57cd64bd43019f6f6ef6b422083bd0523702a9/web.mp4";
const fullFilm = "https://d2jscton1nmbq9.cloudfront.net/public-media/fa98ecd58f4713fe053ed9dccf404b1843d27649900ece8b0bb343e599907dc9/web.mp4";

export default function WorkspacePreviewFilm({ className = "home-workspace__film", compact = false, paused = false, src, poster }) {
  const frame = useRef(null);
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const element = video.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let disposed = false;
    // Set both the property and attribute before attaching a source for Safari.
    element.defaultMuted = true;
    element.muted = true;
    element.setAttribute("muted", "");
    element.setAttribute("playsinline", "");
    const load = () => {
      const source = src || (compact || innerWidth <= 700 ? compactFilm : fullFilm);
      if (element.getAttribute("src") !== source) {
        element.src = source;
        element.load();
      }
    };
    const update = () => {
      if (visible && !document.hidden && !motion.matches && !paused) {
        load();
        element.muted = true;
        element.play().catch(() => {
          if (!disposed && element.paused) setPlaying(false);
        });
      } else {
        element.pause();
      }
    };
    const preloadObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches) load();
    }, { rootMargin: "400px" });
    // Playback follows actual visibility, not the larger preload region.
    const playbackObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    preloadObserver.observe(frame.current);
    playbackObserver.observe(frame.current);
    element.addEventListener("canplay", update);
    window.addEventListener("pageshow", update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      preloadObserver.disconnect();
      playbackObserver.disconnect();
      element.removeEventListener("canplay", update);
      window.removeEventListener("pageshow", update);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      element.pause();
    };
  }, [compact, paused, src]);
  return <div ref={frame} className={className} aria-hidden="true">
    <picture>
      {!poster && <source media="(max-width:700px)" srcSet={"https://d2jscton1nmbq9.cloudfront.net/public-media/1f7487e346cb7da2be763036bcb78f7e0636da247460e19a2c3eff9f3f9c3cf0/web.webp"} />}
      <img src={poster || "https://d2jscton1nmbq9.cloudfront.net/public-media/89e8872cbc086dd259db50b79698237126198f724d327c5f1cceba92b04918b5/web.webp"} alt="" width="1920" height="1080" loading="lazy" />
    </picture>
    <video ref={video} className="nas-background-film" autoPlay loop muted playsInline
      controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1}
      preload="auto" data-playing={playing}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => setPlaying(false)} />
  </div>;
}

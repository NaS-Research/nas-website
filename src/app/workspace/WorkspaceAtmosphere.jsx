"use client";

import { useEffect, useRef } from "react";

const mediaRoot = "/workspace/particles-v2";

function particleMp4(width) {
  return width === 960 ? "https://d2jscton1nmbq9.cloudfront.net/public-media/a87d9dd2853499e0c810502c6b57cd64bd43019f6f6ef6b422083bd0523702a9/web.mp4" : "https://d2jscton1nmbq9.cloudfront.net/public-media/fa98ecd58f4713fe053ed9dccf404b1843d27649900ece8b0bb343e599907dc9/web.mp4";
}

function selectSource(video, layer) {
  const bounds = layer.querySelector(".workspace-atmosphere-frame").getBoundingClientRect();
  const displayedWidth = Math.min(bounds.width, bounds.height * 16 / 9);
  const pixels = displayedWidth * (window.devicePixelRatio || 1);
  const phone = window.innerWidth <= 700;
  const saveData = navigator.connection?.saveData === true;
  if (!phone && !saveData && pixels >= 2200) return `${mediaRoot}/NaS-particle-4K.mp4`;
  const width = phone || saveData ? 960 : 1920;
  const format = video.canPlayType('video/webm; codecs="av01.0.08M.08"') ? "webm" : "mp4";
  if (format === "mp4") return particleMp4(width);
  return `${mediaRoot}/NaS-particle-${width}.${format}`;
}

export default function WorkspaceAtmosphere() {
  const layerRef = useRef(null);
  const videoRef = useRef(null);
  const posterRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const layer = layerRef.current;
    const opening = document.getElementById("workspace-top");
    let animationFrame = 0;
    let disposed = false;

    const play = () => {
      if (!video.getAttribute("src")) {
        video.poster = posterRef.current?.currentSrc || "https://d2jscton1nmbq9.cloudfront.net/public-media/89e8872cbc086dd259db50b79698237126198f724d327c5f1cceba92b04918b5/web.webp";
        video.src = selectSource(video, layer);
      }
      video.play().catch(() => { /* Keep the poster if the browser blocks autoplay. */ });
    };
    const fallback = () => {
      if (video.currentSrc.endsWith(".webm")) {
        video.src = particleMp4(video.currentSrc.endsWith("-960.webm") ? 960 : 1920);
        video.play().catch(() => {});
      }
    };
    const updateOpacity = () => {
      animationFrame = 0;
      if (disposed || !opening) return;
      const distance = Math.max(0, -opening.getBoundingClientRect().top);
      const progress = Math.min(1, distance / (opening.offsetHeight * 0.9));
      const eased = progress * progress * (3 - 2 * progress);
      const pageDistance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pageProgress = Math.min(1, distance / pageDistance);
      // A faint trace keeps dimming after the opening has faded.
      layer.style.opacity = String(Math.max(0.008, 0.85 * (1 - eased) + 0.15 * (1 - pageProgress) ** 2));
    };
    const onScroll = () => {
      if (!animationFrame) animationFrame = requestAnimationFrame(updateOpacity);
    };

    // Scrolling only affects presentation. The source and playhead stay intact.
    video.addEventListener("error", fallback);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateOpacity();
    play();

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      video.removeEventListener("error", fallback);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      video.pause();
    };
  }, []);

  return <>
    <div className="workspace-atmosphere" ref={layerRef} aria-hidden="true">
      <div className="workspace-atmosphere-frame">
        <picture>
          <source media="(max-width: 700px)" srcSet={"https://d2jscton1nmbq9.cloudfront.net/public-media/1f7487e346cb7da2be763036bcb78f7e0636da247460e19a2c3eff9f3f9c3cf0/web.webp"} />
          {/* A responsive still is visible while the video loads. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={posterRef} src={"https://d2jscton1nmbq9.cloudfront.net/public-media/89e8872cbc086dd259db50b79698237126198f724d327c5f1cceba92b04918b5/web.webp"} width="1920" height="1080" alt="" fetchPriority="high" />
        </picture>
        <video ref={videoRef} className="workspace-atmosphere-video" autoPlay muted playsInline loop preload="none" width="1920" height="1080" tabIndex={-1}
          onPlaying={() => { videoRef.current.dataset.ready = "true"; }} />
      </div>
    </div>
  </>;
}

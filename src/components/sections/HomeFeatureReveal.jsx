"use client";

import { useEffect, useRef } from "react";

export default function HomeFeatureReveal({ computing, children }) {
  const pinnedLayer = useRef(null);

  useEffect(() => {
    const layer = pinnedLayer.current;
    if (!layer || typeof ResizeObserver !== "function") return;

    // Let a tall feature scroll far enough to reveal its link before pinning.
    const measure = () => layer.style.setProperty("--home-computing-height", `${layer.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-feature-reveal">
      <div className="home-feature-reveal__pinned" ref={pinnedLayer}>{computing}</div>
      <div className="home-feature-reveal__surface">{children}</div>
    </div>
  );
}

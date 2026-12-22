"use client";

import { useEffect, useRef } from "react";

export default function FigureBarEntrance({ children, className = "nas-bar-chart", id }) {
  const rootRef = useRef(null);
  const hasPlayed = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window) || hasPlayed.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    root.dataset.barMotion = "ready";
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .25)) return;
      observer.disconnect();
      if (!motion.matches) {
        hasPlayed.current = true;
        root.dataset.barMotion = "played";
      } else delete root.dataset.barMotion;
    }, { threshold: .25 });
    observer.observe(root);
    return () => {
      observer.disconnect();
      if (!hasPlayed.current) delete root.dataset.barMotion;
    };
  }, []);

  return <div ref={rootRef} className={className} id={id}>{children}</div>;
}

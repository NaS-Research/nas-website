"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function GalaxyPreview({ asset, poster }) {
  const id = useId();
  const tools = useRef(null);
  const canvas = useRef(null), scene = useRef(null), pointer = useRef(null);
  const selected = useRef("above");
  const [status, setStatus] = useState("poster");
  const [attempt, setAttempt] = useState(0);
  const [pose, setPose] = useState("above");
  const ready = status === "ready";

  // Keep the fixed Ask Nicole button clear of the model controls while scrolling.
  useEffect(() => {
    const bar = tools.current;
    function checkDock() {
      const {top, bottom} = bar.getBoundingClientRect();
      const nearDock = top < window.innerHeight - 80 && bottom > window.innerHeight - 150;
      const position = bottom < window.innerHeight - 80 ? "below" : "above";
      if (!nearDock) bar.removeAttribute("data-near-dock");
      else if (bar.dataset.nearDock !== position) bar.dataset.nearDock = position;
    }
    const observer = new ResizeObserver(checkDock);
    observer.observe(bar);
    window.addEventListener("scroll", checkDock, {passive:true});
    window.addEventListener("resize", checkDock);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkDock);
      window.removeEventListener("resize", checkDock);
    };
  }, []);

  useEffect(() => {
    if (!attempt) return;
    let active = true;
    import("./galaxy").then(({ mountGalaxy }) => {
      if (active) scene.current = mountGalaxy(canvas.current, asset, selected.current, setStatus);
    }).catch(() => { if (active) setStatus("error"); });
    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt, asset]);

  function choose(next) {
    selected.current = next;
    setPose(next);
    scene.current?.reset(next);
    if (status === "poster" || status === "error") {
      setStatus("loading");
      setAttempt(n => n + 1);
    }
  }

  function key(event) {
    const moves = {ArrowLeft: [-8,0], ArrowRight: [8,0], ArrowUp: [0,5], ArrowDown: [0,-5]};
    if (event.key === "Home") choose(pose);
    else if (moves[event.key]) scene.current?.turn(...moves[event.key]);
    else return;
    event.preventDefault();
  }

  return <div className="galaxy-preview" data-state={status}>
    <div className="galaxy-stage" aria-busy={status==="loading"}>
      {!ready && <img loading="lazy" src={poster} alt="Illustration of the Milky Way from above the disk" />}
      <canvas key={attempt} ref={canvas} tabIndex={ready ? 0 : -1} aria-hidden={!ready}
        aria-label="Milky Way model" aria-describedby={id} onKeyDown={key}
        onPointerDown={e => {
          if (!ready || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.current = {x:e.clientX, y:e.clientY};
        }}
        onPointerMove={e => {
          const p = pointer.current;
          if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          scene.current?.turn((p.x-e.clientX)*.28, (e.clientY-p.y)*.18);
          p.x=e.clientX; p.y=e.clientY;
        }}
        onLostPointerCapture={() => { pointer.current=null; }} />
    </div>
    <div ref={tools} className="galaxy-tools">
      <div role="radiogroup" aria-label="Milky Way view">
        {[["above","Above disk"],["edge","Edge-on"]].map(([value,title]) =>
          <label key={value}><input type="radio" name={id} value={value} checked={pose===value}
            onChange={() => choose(value)} onClick={() => { if (pose===value && !ready) choose(value); }}/><span>{title}</span></label>)}
      </div>
      <span id={id} role="status">{ready ? <>Drag to rotate<span className="sr-only"> or use the arrow keys on the model. Press Home to reset.</span></>
        : status === "loading" ? "Loading 3D model…" : status === "error" ? "3D unavailable. Check WebGL or your connection." : "Interactive preview · 48 MB"}</span>
      <button type="button" aria-disabled={status==="loading"} onClick={() => {
        if (status !== "loading") choose(pose);
      }}>{ready ? "Reset view" : status==="error" ? "Retry" : "Load 3D"}</button>
    </div>
  </div>;
}

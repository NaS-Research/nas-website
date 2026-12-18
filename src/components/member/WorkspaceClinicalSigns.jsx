'use client';

import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {directoryPath, directorySearchKey} from '@/app/institute/clinical-signs/public-study/directory.mjs';
import Eyes from '@/app/institute/clinical-signs/Eyes';
import {CYCLE_MS, START_PHASE, STEPS, displacement} from '@/app/institute/clinical-signs/public-study/motion.mjs';
import styles from './WorkspaceClinicalSigns.module.css';

// Use a separate clock so a blink never resets the horizontal quick phase.
function useBlink(paused) {
  const [closure, setClosure] = useState(0);
  useEffect(() => {
    if (paused) return;
    let timer, frame;
    const ease = t => t * t * (3 - 2 * t);
    function schedule() {
      timer = setTimeout(() => {
        const start = performance.now();
        const close = 85 + Math.random() * 20;
        const reopen = close + 28;
        const end = reopen + 155 + Math.random() * 35;
        function update(now) {
          const t = Math.max(0, now - start);
          if (t >= end) {
            setClosure(0);
            schedule();
            return;
          }
          const amount = t < close ? ease(t / close)
            : t < reopen ? 1 : 1 - ease((t - reopen) / (end - reopen));
          setClosure(amount);
          frame = requestAnimationFrame(update);
        }
        frame = requestAnimationFrame(update);
      }, 3200 + Math.random() * 3200);
    }
    setClosure(0);
    schedule();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return paused ? 0 : closure;
}

function GazePreview() {
  const stage = useRef(null);
  const [paused, setPaused] = useState(false);
  const motion = useRef([]);
  const blink = useBlink(paused);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Use the study's 96-frame drift and 6-frame correction. The two SVG
    // eyes are mirrored, so the local axes have opposite signs.
    const samples = Array.from({length: STEPS + 1}, (_, i) =>
      displacement((START_PHASE + i / STEPS) % 1)
    );
    const animations = Array.from(stage.current.querySelectorAll('[data-iris-axis]'), iris => {
      const travel = Number(iris.dataset.irisAxis) * 16;
      return iris.animate(
        samples.map(x => ({translate: (travel * x) + 'px 0'})),
        {duration: CYCLE_MS, iterations: Infinity, easing: 'linear'}
      );
    });
    motion.current = animations;
    function applyPreference() {
      setPaused(preference.matches);
      for (const animation of animations) {
        if (preference.matches) animation.pause();
        else animation.play();
      }
    }
    applyPreference();
    preference.addEventListener('change', applyPreference);
    return () => {
      preference.removeEventListener('change', applyPreference);
      animations.forEach(animation => animation.cancel());
      motion.current = [];
    };
  }, []);

  function toggle() {
    for (const animation of motion.current) {
      if (paused) animation.play();
      else animation.pause();
    }
    setPaused(!paused);
  }

  const label = paused ? 'Play eye movement' : 'Pause eye movement';
  return <div className={styles.preview} ref={stage}>
    <Eyes displacement={0} blink={blink}/>
    <button type="button" className={styles.toggle} aria-label={label} title={label} onClick={toggle}>
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M5 3 17 10 5 17Z' : 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z'}/>
      </svg>
    </button>
  </div>;
}

// The Institute entry opens all signs. Case-to-directory navigation still
// restores the search the reader made inside the directory.
function openAllSigns() {
  try { window.sessionStorage.removeItem(directorySearchKey); } catch {}
}

export default function WorkspaceClinicalSigns() {
  return (
    <section className={styles.card} aria-labelledby="workspace-signs-heading">
      <div className={styles.intro}>
        <h2 id="workspace-signs-heading">Clinical Signs</h2>
        <p>In this example of nystagmus, both eyes drift slowly to one side, then quickly return.</p>
      </div>
      <GazePreview/>
      <Link className="workspace-studio-entry__link" href={directoryPath} prefetch={false} onNavigate={openAllSigns}>
        Explore Clinical Signs
      </Link>
    </section>
  );
}

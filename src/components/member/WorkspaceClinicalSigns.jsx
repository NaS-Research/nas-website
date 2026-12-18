'use client';

import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import Eyes from '@/app/institute/clinical-signs/Eyes';
import {CYCLE_MS, START_PHASE, displacement} from '@/app/institute/clinical-signs/public-study/motion.mjs';
import styles from './WorkspaceClinicalSigns.module.css';

function GazePreview() {
  const stage = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !window.IntersectionObserver) return;
    let frame;
    let start;
    function stop() {
      cancelAnimationFrame(frame);
      setOffset(0);
    }
    function animate(time) {
      start ??= time;
      const cycles = (time - start) / CYCLE_MS;
      if (cycles >= 2 || motion.matches) return stop();
      // In a frontal view, the patient's right appears on the viewer's left.
      setOffset(-16 * displacement((START_PHASE + cycles) % 1));
      frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || motion.matches) return;
      observer.disconnect();
      frame = requestAnimationFrame(animate);
    }, {threshold: 0.5});
    observer.observe(stage.current);
    motion.addEventListener('change', stop);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', stop);
    };
  }, []);

  return <div ref={stage} aria-hidden="true"><Eyes displacement={offset}/></div>;
}

export default function WorkspaceClinicalSigns() {
  return (
    <section className={styles.card} aria-labelledby="workspace-signs-heading">
      <div>
        <h2 id="workspace-signs-heading">Clinical Signs</h2>
        <p>In this example of nystagmus, both eyes drift slowly to one side, then quickly return.</p>
        <Link className="workspace-studio-entry__link" href="/institute/clinical-signs?case=horizontal-jerk-nystagmus" prefetch={false}>
          Explore Clinical Signs
        </Link>
      </div>
      <GazePreview/>
    </section>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Eyes from './Eyes';
import { CYCLE_MS, START, STEPS, phaseLabel, positionAt, viewerOffset } from './motion.mjs';
import styles from './study.module.css';

const explanations = {
  jerk: 'Watch the eyes drift slowly toward the patient’s left, then snap back toward the patient’s right. The quick correction makes this right-beating.',
  pendular: 'Watch the eyes move smoothly back and forth at roughly equal speeds, without a separate quick correction.',
};
const HPAD = 8;
const PLOT_WIDTH = 584;
const plotY = (value) => 35 - value * 23;

function Icon({ name }) {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
    {name === 'play' ? <path d="M7 4.3v11.4l9-5.7-9-5.7Z" fill="currentColor"/> :
      name === 'pause' ? <path d="M7 5v10m6-10v10" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/> :
      <path d={name === 'prev' ? 'M5 5v10m9-10-6 5 6 5V5Z' : 'M15 5v10m-9-10 6 5-6 5V5Z'} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"/>}
  </svg>;
}

export default function NystagmusStudy() {
  const [pattern, setPattern] = useState('jerk');
  const [phase, setPhase] = useState(START);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const positionRef = useRef(START);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!playing) return;
    let previous;
    function animate(now) {
      if (previous !== undefined) {
        positionRef.current = (positionRef.current + Math.min(now - previous, 80) / (CYCLE_MS * (slow ? 2 : 1))) % 1;
        setPhase(positionRef.current);
      }
      previous = now;
      frameRef.current = requestAnimationFrame(animate);
    }
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [playing, slow]);

  function seek(value) {
    setPlaying(false);
    cancelAnimationFrame(frameRef.current);
    positionRef.current = Math.max(0, Math.min(1, value));
    setPhase(positionRef.current);
  }

  function select(next) {
    if (next !== pattern) {
      seek(START);
      setPattern(next);
    }
  }

  const curve = useMemo(() => Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    return `${i ? 'L' : 'M'}${(HPAD + t * PLOT_WIDTH).toFixed(2)} ${plotY(positionAt(pattern, t)).toFixed(2)}`;
  }).join(' '), [pattern]);
  const displacement = positionAt(pattern, phase);
  const cursorX = HPAD + phase * PLOT_WIDTH;
  const cycle = Math.round(phase * 100);
  const phaseName = phaseLabel(pattern, phase);

  return (
    <section aria-label="Eye movement comparison">
      <div className={styles.patternRow}>
        <div className={styles.segment} role="group" aria-label="Movement pattern" data-pattern={pattern}>
          <button type="button" onClick={() => select('jerk')} aria-pressed={pattern === 'jerk'}>Horizontal jerk</button>
          <button type="button" onClick={() => select('pendular')} aria-pressed={pattern === 'pendular'}>Pendular</button>
        </div>
        <span className={styles.schematic}>Schematic animation</span>
      </div>

      <div className={styles.comparison}>
        <figure className={styles.panel}>
          <figcaption><span className={styles.dot}/>Steady gaze</figcaption>
          <Eyes displacement={0}/>
        </figure>
        <figure className={styles.panel}>
          <figcaption><span className={styles.dotActive}/>Nystagmus</figcaption>
          <Eyes displacement={viewerOffset(displacement)}/>
        </figure>
      </div>

      <div className={styles.inspector}>
        <div className={styles.traceHeader}>
          <h2>Eye position</h2>
          <span>{phaseName}</span>
        </div>
        <div className={styles.traceBody}>
          <div className={styles.directions} aria-hidden="true"><span>Patient’s right</span><span>Patient’s left</span></div>
          <svg viewBox="0 0 600 70" preserveAspectRatio="none" role="img" aria-label={pattern === 'jerk'
            ? 'Schematic trace: a gradual drift toward the patient’s left, followed by a quick correction right.'
            : 'Schematic trace: smooth oscillation with no separate corrective phase.'}>
            <path d="M8 12H592 M8 58H592" stroke="#272a31" vectorEffect="non-scaling-stroke"/>
            <path d="M8 35H592" stroke="#454951" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>
            <path d={curve} stroke="#e4b983" strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke"/>
            <line x1={cursorX} x2={cursorX} y1="3" y2="67" stroke="#a8afb9" opacity=".64" vectorEffect="non-scaling-stroke"/>
            <circle cx={cursorX} cy={plotY(displacement)} r="3.5" fill="#fff0d4"/>
          </svg>
        </div>

        <div className={styles.transport}>
          <div className={styles.playback} role="group" aria-label="Playback controls">
            <button type="button" title="Previous step" aria-label="Previous step" onClick={() => seek((Math.round(phase * STEPS) - 1) / STEPS)} disabled={phase <= 0}><Icon name="prev"/></button>
            <button type="button" className={styles.play} aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => { if (playing) cancelAnimationFrame(frameRef.current); setPlaying(!playing); }}><Icon name={playing ? 'pause' : 'play'}/></button>
            <button type="button" title="Next step" aria-label="Next step" onClick={() => seek((Math.round(phase * STEPS) + 1) / STEPS)} disabled={phase >= 1}><Icon name="next"/></button>
          </div>
          <div className={styles.scrub}>
            <input type="range" aria-label="Position in motion cycle" aria-valuetext={`${cycle}% of cycle, ${phaseName}`} min="0" max={STEPS} step="1" value={Math.round(phase * STEPS)} onChange={(event) => seek(Number(event.target.value) / STEPS)} style={{ '--progress': `${cycle}%` }}/>
            <span aria-hidden="true">{cycle}%</span>
          </div>
          <button type="button" className={styles.speed} aria-label="Slow motion, half speed" aria-pressed={slow} onClick={() => setSlow(!slow)}>{slow ? '0.5× speed' : '1× speed'}</button>
        </div>
      </div>
      <div className={styles.note}>
        <h2>What to notice</h2>
        <p>{explanations[pattern]}</p>
      </div>
    </section>
  );
}

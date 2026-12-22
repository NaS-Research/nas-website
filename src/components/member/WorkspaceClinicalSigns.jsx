'use client';

import Link from 'next/link';
import {chooseSign, signPreviews} from '@/lib/member/clinical-previews.mjs';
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

function PreviewLink({sign, stage, children}) {
  return <Link className={styles.preview} href={sign.href} prefetch={false} ref={stage}
    aria-label={'View ' + sign.title + ' in Clinical Signs'}>
    {children}
  </Link>;
}

function GazePreview({sign}) {
  const stage = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const blink = useBlink(reducedMotion);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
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
    return () => animations.forEach(animation => animation.cancel());
  }, [reducedMotion]);

  return <PreviewLink sign={sign} stage={stage}>
    <Eyes displacement={0} blink={blink}/>
  </PreviewLink>;
}

function HivesPreview({sign}) {
  const motion = useRef(null);
  useEffect(() => {
    const el = motion.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let version = 0;
    function still() {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    function sync() {
      const visit = ++version;
      if (preference.matches) return still();
      el.src = sign.motion;
      el.play().catch(() => { if (visit === version) still(); });
    }
    sync();
    preference.addEventListener('change', sync);
    return () => {
      ++version;
      preference.removeEventListener('change', sync);
      still();
    };
  }, [sign.motion]);
  return <PreviewLink sign={sign}>
    <div className={styles.whealSurface} role="img" aria-label={sign.alt}>
      <video ref={motion} muted playsInline loop preload="none" poster={sign.poster} aria-hidden="true" disablePictureInPicture/>
    </div>
  </PreviewLink>;
}

function AnklePreview({sign}) {
  const [typical, edema] = sign.views;
  const [failed, setFailed] = useState(null);
  const [ready, setReady] = useState({});
  const moving = !failed && ready.typical && ready.edema;
  const fallback = failed === 'edema' ? typical : edema;
  return <PreviewLink sign={sign}>
    <div className={moving ? styles.plate+' '+styles.moving : styles.plate} role="img" aria-label={moving
      ? 'Two views of the same ankle. Swelling softens the ankle outline and obscures the tendons on top of the foot.'
      : fallback.alt}>
      <img src={fallback.asset} alt="" width={1088} height={680}
        onLoad={()=>setReady(state=>({...state,edema:true}))} onError={()=>setFailed('edema')}/>
      {!failed && <img className={moving ? styles.top : styles.pending} src={typical.asset} alt="" width={1088} height={680}
        onLoad={()=>setReady(state=>({...state,typical:true}))} onError={()=>setFailed('typical')}/>}
      {moving && <>
        <div className={styles.a}>{typical.label}</div>
        <div className={styles.b}>{edema.label}</div>
      </>}
    </div>
  </PreviewLink>;
}

// Open the full catalog even after a previous search.
function openAllSigns() {
  try { window.sessionStorage.removeItem(directorySearchKey); } catch {}
}

const previews = signPreviews();
const historyKey = 'nas-institute-previous-sign';

function remember(sign) {
  try { if (sign) window.localStorage.setItem(historyKey, sign.id); } catch {}
}

export default function WorkspaceClinicalSigns() {
  const [sign, setSign] = useState(null);
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let previous;
    try { previous = window.localStorage.getItem(historyKey); } catch {}
    const selected = chooseSign(previews, previous);
    remember(selected);
    setSign(selected);
  }, []);

  return (
    <section className={styles.card} data-preview={sign?.id} aria-labelledby="workspace-signs-heading">
      <div className={styles.intro}>
        <h2 id="workspace-signs-heading">Clinical Signs</h2>
        <p>{sign?.description ?? 'Compare examples of clinical signs and learn what to look for.'}</p>
      </div>
      {sign?.renderer === 'gaze' ? <GazePreview sign={sign}/>
        : sign?.renderer === 'macro' ? <HivesPreview sign={sign}/>
        : sign?.renderer === 'ankle' ? <AnklePreview sign={sign}/>
        : <div className={styles.preview} aria-hidden="true"/>}
      <Link className={styles.action + ' workspace-studio-entry__link'} href={directoryPath} prefetch={false} onNavigate={openAllSigns}>
        Explore Clinical Signs
      </Link>
    </section>
  );
}

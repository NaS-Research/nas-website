import {useEffect, useRef} from 'react';
import assets from './adult-media.json';
import {CYCLE_MS, STEPS} from './motion.mjs';
import {drawGaze, gazeSheets, FRAME_WIDTH, FRAME_HEIGHT} from './gaze-frames.mjs';
import {blinkFrame, drawBlink, loadBlink} from './blink.mjs';
import './adult-motion.css';

export default function GazePreview({loading}) {
  const preview = useRef(null);
  const portrait = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface.getContext('2d');
    if (!ctx) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, ready = false;
    let sheets, blink, frame, start, previous = -1;

    function paint(now) {
      start ??= now;
      const index = Math.floor((now - start) * STEPS / CYCLE_MS);
      if (index !== previous) {
        const lid = blink ? blinkFrame(index) : -1;
        if (lid >= 0) drawBlink(ctx, blink, lid);
        else drawGaze(ctx, sheets, index % STEPS);
        previous = index;
      }
      frame = requestAnimationFrame(paint);
    }

    function sync() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      start = undefined;
      if (preference.matches || !visible || document.hidden) {
        ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
        previous = -1;
        return;
      }
      if (ready) {
        frame = requestAnimationFrame(paint);
      } else if (!sheets) {
        sheets = gazeSheets();
        Promise.all([portrait.current, ...sheets].map(image => image.decode())).then(() => {
          if (disposed) return;
          loadBlink('jerk').then(image => { blink = image; });
          ready = true;
          sync();
        }).catch(() => {
          // The still portrait remains visible if a motion sheet is unavailable.
        });
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(preview.current);
    preference.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      observer.disconnect();
      preference.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={preview} className="case-preview case-eyes" aria-hidden="true">
    <div className="adult-portrait">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={portrait} src={assets['front.webp']} width="1800" height="2160" alt="" loading={loading}/>
      <canvas ref={canvas} width={FRAME_WIDTH} height={FRAME_HEIGHT}/>
    </div>
  </div>;
}

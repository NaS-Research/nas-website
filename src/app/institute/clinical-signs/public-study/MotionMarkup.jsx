import CaseAssociations from './CaseAssociations';
import {associatedConditions, medicationTriggers, clinicalSources} from './nystagmus-associations.mjs';
import assets from './adult-media.json';
import './adult-motion.css';

export default function MotionMarkup(){
  return <div className="study-frame motion adult-study">
    <header>
      <div className="brand"><a href="/institute/clinical-signs" id="back-directory">← Clinical Signs</a></div>
      <h1>Nystagmus</h1>
      <p className="definition">Nystagmus is an involuntary, recurring movement of the eyes.</p>
    </header>
    <div className="adult-layout">
      <figure>
        <div className="adult-portrait" id="comparison" role="img" aria-label="Adult A facing you">
          {/* Native Blender portrait and registered motion strip share a single camera. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assets["front.webp"]} width="1800" height="2160" alt="" fetchPriority="high"/>
          <canvas width="704" height="160" aria-hidden="true"/>
        </div>
        <figcaption className="sides"><span>Patient’s right</span><span>Patient’s left</span></figcaption>
      </figure>
      <div className="adult-tools">
        <fieldset className="segmented" id="condition" disabled>
          <legend className="sr">Choose eye movement</legend>
          <label><input className="sr" type="radio" name="condition" value="jerk" defaultChecked/><span>Nystagmus</span></label>
          <label><input className="sr" type="radio" name="condition" value="normal"/><span>Steady gaze</span></label>
        </fieldset>
        <p id="motion-load" role="status">Loading eye movements…</p>
        <section className="eye-player" aria-labelledby="trace-title" data-mode="jerk" data-phase="drift">
          <div className="player-heading">
            <h2 id="trace-title">Eye position</h2>
            <output htmlFor="timeline" aria-hidden="true"><strong id="elapsed">0.80</strong> / 1.70 s</output>
          </div>
          <div className="eye-plot">
            <div className="eye-axis" aria-hidden="true"><span>Patient right</span><span>Center</span><span>Patient left</span></div>
            <div className="eye-track">
              <svg id="comparison-trace" viewBox="0 0 408 116" preserveAspectRatio="none" role="img" aria-label="Both eyes drift slowly toward the patient’s left, then quickly return to the right.">
                <defs>
                  <linearGradient id="gaze-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="currentColor" stopOpacity=".17"/>
                    <stop offset="1" stopColor="currentColor" stopOpacity=".008"/>
                  </linearGradient>
                </defs>
                <path className="plot-grid" d="M0 10H408M0 106H408M0 10V106M102 10V106M204 10V106M306 10V106M408 10V106"/>
                <path className="plot-mid" d="M0 58H408"/>
                <rect className="quick-zone" x="384" y="10" width="24" height="96"/>
                <path className="trace-fill" id="trace-fill" fill="url(#gaze-fill)"/>
                <path className="drift-line" id="drift-line"/>
                <path className="return-line" id="return-line"/>
              </svg>
              <div className="eye-playhead" aria-hidden="true"><i/></div>
              <input id="timeline" type="range" min="0" max="102" step="1" defaultValue="48" disabled
                aria-label="Eye position over time" aria-describedby="scrub-help" title="Drag to scrub or use the arrow keys"/>
              <span className="sr" id="scrub-help">Drag across the graph or use the arrow keys to step one frame at a time.</span>
            </div>
          </div>
          <div className="phase-row">
            <div className="phase-links">
              <button type="button" data-seek="0" disabled title="Pause at the start of the slow drift">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5l15 10m-6 1 6-1-1-6"/></svg>
                Slow drift <span>1.60 s</span>
              </button>
              <button type="button" data-seek="96" disabled title="Pause at the start of the quick return">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 18 14 2m-6 2 6-2 2 6"/></svg>
                Quick return <span>0.10 s</span>
              </button>
            </div>
            <span id="phase" className="sr"/>
          </div>
          <div className="transport" role="group" aria-label="Playback controls">
            <div className="transport-actions">
              <button type="button" id="reset" title="Reset to center" aria-label="Reset to center" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.4 8.4 0 1 1 1 6M4 4v6h6"/></svg>
              </button>
              <button type="button" id="previous" title="Previous frame" aria-label="Previous frame" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14M19 5 9 12l10 7Z"/></svg>
              </button>
              <button type="button" id="play" title="Play" aria-label="Play" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path className="play-symbol" d="M7 4 20 12 7 20Z"/><path className="pause-symbol" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
              </button>
              <button type="button" id="next" title="Next frame" aria-label="Next frame" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5v14M5 5l10 7-10 7Z"/></svg>
              </button>
            </div>
            <div className="speed-choices" role="group" aria-label="Playback speed">
              <button type="button" data-speed="0.25" aria-pressed="false" aria-label="Quarter speed" disabled>¼×</button>
              <button type="button" data-speed="0.5" id="slow" aria-pressed="false" aria-label="Half speed" disabled>½×</button>
              <button type="button" data-speed="1" aria-pressed="true" aria-label="Normal speed" disabled>1×</button>
            </div>
          </div>
          <p id="preference" hidden>Reduced motion is on. Press Play or step through the movement one frame at a time.</p>
        </section>
        <section className="note" aria-labelledby="notice-title">
          <h2 id="notice-title">What to notice</h2>
          <p>Both eyes drift slowly toward the patient’s left, then flick back to the right. The fast movement gives this pattern its name, <strong>right-beating nystagmus</strong>. The patient’s right is on your left.</p>
        </section>
        <details className="rig">
          <summary>Explore each eye independently</summary>
          <p>Moving a slider pauses the example. Press Play to return to coordinated movement.</p>
          <label>Patient’s right eye <input id="right-eye" type="range" min="-18" max="18" step="1" defaultValue="0" disabled/></label>
          <label>Patient’s left eye <input id="left-eye" type="range" min="-18" max="18" step="1" defaultValue="0" disabled/></label>
        </details>
      </div>
    </div>
    <CaseAssociations associatedConditions={associatedConditions} medicationTriggers={medicationTriggers}/>
    <details className="hives-references">
      <summary>Clinical sources</summary>
      <ul>{clinicalSources.map(({href, label}) => (
        <li key={href}><a href={href} rel="noreferrer">{label}</a></li>
      ))}</ul>
    </details>
    <footer>Educational illustration of a fictional adult. Not for diagnosis.</footer>
  </div>;
}

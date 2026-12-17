export default function MotionMarkup(){
return <div className="study-frame motion">

<header>
  <div className="brand"><a href="/institute/clinical-signs" id="back-directory">← Clinical Signs</a></div>
  <h1>Nystagmus</h1>
  <p className="definition">Nystagmus is an involuntary, recurring movement of the eyes.</p>
  <p className="lede">Compare steady fixation with a right-beating horizontal jerk.</p>
</header>
<section aria-labelledby="compare-title">
  <h2 id="compare-title" className="sr">Eye movement comparison</h2>
  <div className="compare-toolbar">
    <fieldset className="segmented" id="layout"><legend className="sr">Comparison layout</legend>
      <label><input className="sr" type="radio" name="layout" value="paired" defaultChecked/><span>Side by side</span></label>
      <label><input className="sr" type="radio" name="layout" value="single"/><span>Single view</span></label>
    </fieldset>
    <fieldset className="segmented" id="condition" hidden><legend className="sr">Visible example</legend>
      <label><input className="sr" type="radio" name="condition" value="normal" defaultChecked/><span>Typical</span></label>
      <label><input className="sr" type="radio" name="condition" value="jerk"/><span>With the sign</span></label>
    </fieldset>
  </div>
  <div className="comparison" id="comparison" data-layout="paired">
    <figure data-example="normal"><figcaption><i aria-hidden="true"></i><span>Typical<small>Steady fixation</small></span></figcaption>
      <div className="well" data-scene="normal" role="img" aria-label="Front view of both eyes with a steady gaze">
        <p className="fallback">3D preview requires WebGL. The motion trace and frame controls are still available.</p>
      </div>
      <div className="sides"><span>Patient right</span><span>Patient left</span></div>
    </figure>
    <figure data-example="jerk"><figcaption><i className="active" aria-hidden="true"></i><span>With the sign<small>Right-beating jerk</small></span></figcaption>
      <div className="well" data-scene="jerk" role="img" aria-label="Front view of both eyes showing right-beating horizontal jerk nystagmus">
        <p className="fallback">3D preview requires WebGL. The motion trace and frame controls are still available.</p>
      </div>
      <div className="sides"><span>Patient right</span><span>Patient left</span></div>
    </figure>
  </div>
</section>
<section className="inspector" aria-labelledby="trace-title">
  <div className="trace-head"><h2 id="trace-title">Eye position</h2><span id="phase"></span></div>
  <div className="trace-body">
    <div className="axis" aria-hidden="true"><span>Patient right</span><span>Patient left</span></div>
    <svg id="comparison-trace" viewBox="0 0 600 84" preserveAspectRatio="none" role="img" aria-label="The schematic trace slopes slowly toward the patient's left and then quickly toward their right.">
      <path className="guide" d="M8 11H592M8 73H592"/>
      <path className="center" d="M8 42H592"/>
      <path id="curve"/>
      <line id="cursor" y1="3" y2="81"/>
      <circle id="sample" r="4"/>
    </svg>
  </div>
  <div className="controls">
    <button type="button" id="play"><span aria-hidden="true">▶</span> Play</button>
    <button type="button" id="slow" aria-pressed="false">Slow <span>0.5×</span></button>
    <button type="button" id="reset">Reset</button>
    <input id="timeline" type="range" min="0" max="120" step="1" aria-label="Position in motion cycle"/>
    <output htmlFor="timeline" id="percent" aria-hidden="true"></output>
  </div>
  <p className="subtle-note">Switch views without losing your place in the motion cycle.</p>
  <p id="preference" hidden>Reduced motion is on. This study starts paused; use the timeline to inspect individual positions.</p>
</section>
<section className="note" aria-labelledby="notice-title">
  <h2 id="notice-title">What to notice</h2>
  <p>Both eyes drift slowly toward the patient’s left, then return quickly to their right. The quick phase gives this example its name: <strong>right-beating</strong>. In this face-on view, the patient’s right is on your left.</p>
</section>
<details className="rig">
  <summary>Technical check: move each eye independently</summary>
  <p>These manual offsets are for checking the rig, not part of the teaching example. Playback clears them.</p>
  <label>Patient’s right eye <input id="right-eye" type="range" min="-18" max="18" step="1" defaultValue="0"/></label>
  <label>Patient’s left eye <input id="left-eye" type="range" min="-18" max="18" step="1" defaultValue="0"/></label>
</details>
<footer>Educational illustration. Motion and model appearance are schematic, not patient data or a diagnostic tool. <span>Sources: <a href="https://www.aao.org/eye-health/diseases/what-is-nystagmus" rel="noreferrer">American Academy of Ophthalmology</a> · <a href="https://eyewiki.aao.org/Nystagmus" rel="noreferrer">EyeWiki</a></span></footer>

</div>;
}

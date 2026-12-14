import {useId, useRef, useState} from "react";
import InlineModelPreview from "@/components/anatomy-studio/InlineModelPreview";
import {films, watch, landmarks} from "./course.mjs";
import {RespiratoryVideos} from "./RespiratoryVideos";
import {transcript, lungTranscript} from "./captions.mjs";
import {levels} from "./progress.mjs";
import {Tree, Icon, Away, FigureLabel, Switches} from "./UI";

function at(seconds) {
  return String(Math.floor(seconds / 60)) + ":" + String(seconds % 60).padStart(2, "0");
}

export function Film({art, activity, update, autoplay = false, linkOnly = false}) {
  const id = activity.film || "tree", film = films[id];
  const companion = id === "lungs";
  const chapters = companion ? lungTranscript : transcript;
  const [start, setStart] = useState(autoplay && !linkOnly ? 0 : null);
  // A direct file has no HTTP referrer. Send play actions to the full film in that case.
  const Play = linkOnly ? "a" : "button";
  function controls(time) {
    return linkOnly ? {href:watch(film, time),target:"_blank",rel:"noopener noreferrer"} :
      {type:"button",onClick:() => playFrom(time)};
  }
  const player = useRef(null), poster = useRef(null);
  function close() {
    setStart(null);
    requestAnimationFrame(() => poster.current?.focus());
  }
  function playFrom(time) {
    setStart(time);
    requestAnimationFrame(() => {
      player.current?.scrollIntoView({block: "center", behavior: "instant"});
      player.current?.focus({preventScroll:true});
    });
  }
  return <section className="rs-film" aria-labelledby="rs-film-title">
    <div className="rs-cinema">
      {start == null ? <Play ref={poster} {...controls(0)} aria-label={"Play " + film.title + ", full English film, " + film.length + (linkOnly ? " on YouTube (opens in a new tab)" : "")}>
        {companion ? <img className="rs-cinema-lungs" width="1612" height="1210" alt="" src={art.lungs}/> : <Tree art={art}/>}
        <span className="rs-film-play"><Icon name="play" size={29}/></span>
        <span className="rs-runtime">English · {film.length}</span>
      </Play> : <iframe ref={player} title={film.title + " · English"}
        src={"https://www.youtube-nocookie.com/embed/" + film.id + "?rel=0&playsinline=1&cc_lang_pref=en&cc_load_policy=1&autoplay=1&start=" + start}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
    </div>
    <div className="rs-film-info">
      <p className="rs-eyebrow">{companion ? "Companion" : "NaS film"} · English · {film.length}</p>
      <h2 id="rs-film-title" aria-live="polite">{film.title}</h2>
      <p>{companion ? "At 1:16, hear where the base of each lung rests. At 2:19, listen for the lobe count on each side." :
        "Watch the first split at 0:39 and follow the branches to individual lobes at 1:28."}</p>
      <div className="rs-inline">
        <Away href={watch(film, start || 0)}>Open on YouTube</Away>
        {start != null && <button onClick={close} className="rs-link">Close player</button>}
      </div>
      <p className="rs-small">{linkOnly ? "Films open on YouTube in a new tab." : "Loading the player connects to YouTube."} The full transcript works without video.</p>
    </div>
    <RespiratoryVideos section="airways" current={id} choose={film=>{setStart(null); update({film}); requestAnimationFrame(()=>poster.current?.focus());}}/>
    <details className="rs-details rs-transcript">
      <summary><Icon name="book" />Read the English transcript</summary>
      <div>
        {chapters.map(part => <div className="rs-cue" key={part.seconds}>
          <Play className="rs-link" {...controls(part.seconds)} aria-label={"Play from " + at(part.seconds) + " · " + part.title + (linkOnly ? " on YouTube (opens in a new tab)" : "")}>{at(part.seconds)} <Icon name="play" size={12}/></Play>
          <div><h3>{part.title}</h3><p>{part.text}</p></div>
        </div>)}
      </div>
    </details>
  </section>;
}

export function Anatomy({art, acinus, base, level, activity, update}) {
  const active = activity.node ?? 0;
  const selected = landmarks[active];
  const tier = levels.indexOf(level);
  const microscopic = active >= 3;
  const [rotating, setRotating] = useState(false);
  const viewId = useId();
  const showingModel = microscopic && rotating && acinus;
  const poster = acinus && <img src={acinus.image} width={960} height={720}
    alt={acinus.alt}/>;
  const select = i => update({node:i});
  return <section className="rs-feature" aria-labelledby="rs-anatomy-title">
    <FigureLabel number="01">Explore the anatomy</FigureLabel>
    <h2 id="rs-anatomy-title">Trace the route.</h2>
    <p>Choose a label or a point on the image. Stops 4 and 5 use a close-up of the smallest airways and air sacs.</p>
    <div className="rs-landmarks">
      <figure>
        <div className="rs-anatomy-view" id={viewId}>
          <div className={microscopic ? "rs-inset" : "rs-tree-view"}>
            {showingModel ? <InlineModelPreview className="rs-acinus-3d" asset={acinus.asset} poster={poster}/> :
              microscopic ? poster : <Tree art={art}/>}
            {!showingModel && (!microscopic || acinus) && landmarks.map((point,i) => (i >= 3) === microscopic &&
              <button type="button" className="rs-pin" key={point.name} aria-pressed={i === active}
                aria-label={(i + 1) + " · Locate " + point.name} onClick={() => select(i)} style={{left:point.x + "%",top:point.y + "%"}}>
                <span>{i+1}</span>
              </button>)}
          </div>
        </div>
        <figcaption>
          {microscopic ? "NaS alveolar acinus cutaway. A small airway leads into clusters of air sacs." : "NaS bronchial tree. The smallest airways and sacs are outside this view."}
          {microscopic && acinus && <button type="button" className="rs-link rs-acinus-toggle" aria-controls={viewId}
            onClick={() => setRotating(value => !value)}>
            <Icon name={showingModel ? "back" : "rotate"} size={16}/>
            {showingModel ? "Show numbered landmarks" : "Rotate in 3D"}
          </button>}
        </figcaption>
      </figure>
      <div className="rs-index">
        <div className="rs-labels" role="group" aria-label="Airway landmarks">
          {landmarks.map((point,i) => <button type="button" key={point.name} onClick={() => select(i)} aria-pressed={i === active}>
            <span>{i+1}</span>{point.name}<Icon name="arrow" size={17}/>
          </button>)}
        </div>
        <div className="rs-focus" role="status" aria-live="polite" aria-atomic="true">
          <h3>{selected.short}</h3><p>{selected.info[tier]}</p>
        </div>
      </div>
    </div>
    <details className="rs-details">
      <summary>Read the complete route in text</summary>
      <div><p>Air enters through the nose or mouth, crosses the pharynx (throat) and passes through the larynx (voice box).</p>
        <ol className="rs-plain-route">{landmarks.map(l => <li key={l.name}><strong>{l.name}</strong><p>{l.info[tier]}</p></li>)}</ol>
        <p>On the way out, air follows the route in reverse.</p>
      </div>
    </details>
    <div className="rs-related">
      <div><h3>See the lungs in context</h3><p>In the companion film, compare the left and right lungs. The model shows their overall shape. Its surface grooves only approximate the lobe boundaries.</p>
        <Away href={watch(films.lungs)}>{films.lungs.title}</Away>
      </div>
      <div><h3>Rotate a model</h3><p>Open the existing 3D models in Anatomy Studio.</p>
        <div className="rs-inline"><Away href={base + "/learn/anatomy?model=bronchial-tree"}>Bronchial tree</Away><Away href={base + "/learn/anatomy?model=alveolar-acinus"}>Alveoli</Away><Away href={base + "/learn/anatomy?model=lungs"}>Lungs</Away></div>
      </div>
    </div>
  </section>;
}

"use client";

import {useEffect, useRef} from "react";
import {studioAnnouncementModels} from "@/data/studioAnnouncement.mjs";
import {mountStudioAnnouncement} from "./mountStudioAnnouncement.mjs";
import "./studio-announcement.css";

const interaction = "Drag to rotate or pinch to zoom. With a keyboard, use left and right arrows to rotate, plus and minus to zoom, and Home to reset.";

function Model({model, study = false, index = 0, count}) {
  return <figure
    className={study ? "gallery_studyFigure__XMDF_" : "announcement-pair__figure"}
    role={study ? undefined : "group"}
    aria-roledescription={study ? undefined : "slide"}
    aria-label={study ? undefined : index + 1 + " of " + count}
    hidden={!study && index !== 0}
  >
    <div className="announcement-model" data-announcement-model={model.id}>
      <div className="announcement-model__surface" role="group" tabIndex={0} aria-label={model.title + ". " + interaction}/>
      <p className="announcement-model__status" role="status">
        <span/>
        <a hidden className="announcement-model__fallback" href={"/institute/3d-studio?model=" + model.id}>Open in 3D Studio</a>
      </p>
    </div>
    <figcaption>{!study && <strong>{model.title}</strong>}{model.caption}</figcaption>
  </figure>;
}

export default function StudioAnnouncementGallery({kind}) {
  const root = useRef(null);
  const models = studioAnnouncementModels[kind];
  const rail = "studio-announcement-" + kind;
  useEffect(() => mountStudioAnnouncement(root.current), []);
  return <div className="studio-announcement-gallery" ref={root}>
    {kind === "studies" ? <div className="announcement-study-pair">
      {models.map(model => <Model model={model} study key={model.id}/>)}
    </div> : <section
      className="announcement-carousel"
      aria-label={kind === "featured" ? "Featured 3D Studio models" : "3D Studio models"}
      aria-roledescription="carousel"
      data-wrap=""
    >
      <div className="studio-announcement-arrows">
        <button type="button" aria-label="Previous model" aria-controls={rail} data-model-previous>←</button>
        <button type="button" aria-label="Next model" aria-controls={rail} data-model-next>→</button>
      </div>
      <div id={rail} data-model-rail="">
        {models.map((model, index) => <Model key={model.id} model={model} index={index} count={models.length}/>)}
      </div>
      <p className="studio-announcement-position" aria-live="polite">Model 1 of {models.length}</p>
    </section>}
  </div>;
}

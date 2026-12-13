"use client";

import { useState } from "react";
import { InteractiveModel } from "@/components/research/anatomy-release-preview/ArticleInteractiveModel";
import { ALBUTEROL_MODELS } from "@/lib/albuterol-models.mjs";
import styles from "./AlbuterolModelGallery.module.css";

export default function AlbuterolModelGallery() {
  const [selected, setSelected] = useState(null);

  return (
    <section id="albuterol-3d" className={styles.gallery} aria-labelledby="albuterol-3d-title">
      <h2 id="albuterol-3d-title">Albuterol in 3D</h2>
      <p>The generic capped inhaler is illustrative. The carton depicts Perrigo’s 8.5 g packaging.</p>
      <div className={styles.options} role="group" aria-label="Choose an Albuterol model">
        {ALBUTEROL_MODELS.map(model => (
          <button key={model.id} type="button" aria-pressed={selected?.id === model.id}
            aria-controls="albuterol-model-viewer" onClick={() => setSelected(model)}>
            {model.label}
          </button>
        ))}
      </div>
      <div id="albuterol-model-viewer" className={styles.viewer}>
        {selected ? (
          <>
            <p>Drag to rotate, or focus the model and use the arrow keys.</p>
            <InteractiveModel key={selected.id} asset={selected} />
          </>
        ) : <p>Select a model to start the interactive preview.</p>}
      </div>
      <noscript><p>The 3D viewer requires JavaScript.</p></noscript>
    </section>
  );
}

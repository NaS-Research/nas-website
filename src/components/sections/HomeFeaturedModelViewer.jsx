"use client";

import { useEffect, useMemo, useState } from "react";
import StudioViewport from "@/components/anatomy-studio/StudioViewport";
import { createOrganLoader } from "@/lib/anatomy-studio/loader.mjs";
import { disposeModel, parseModel } from "@/lib/anatomy-studio/model-scene.mjs";
import { initialSelection } from "@/lib/anatomy-studio/selection.mjs";

const selection = initialSelection();
const noRegions = [];
const ignoreSelection = () => {};

export default function HomeFeaturedModelViewer({ asset, poster }) {
  const [load, setLoad] = useState({ status: "idle" });
  const [command, setCommand] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const loader = useMemo(() => createOrganLoader({ parse: parseModel, dispose: disposeModel, notify: setLoad }), []);
  const orbitOptions = useMemo(() => ({ ...asset.viewProfile, enableZoom: false, enablePan: false }), [asset]);

  useEffect(() => {
    loader.load(asset);
    return () => loader.dispose();
  }, [asset, loader]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  if (load.status !== "ready") {
    const failed = ["error", "context-lost", "blocked"].includes(load.status);
    return <>
      {poster}
      <div className="home-model-view-status">
        <p role="status">{failed ? "3D preview unavailable." : "Loading the 3D model…"}</p>
        {failed && <button type="button" onClick={() => loader.load(asset)}>Try again</button>}
      </div>
    </>;
  }

  return <>
    <div className="home-model-viewport">
      <StudioViewport
        model={load.model}
        structures={asset.structures}
        selection={selection}
        preserveMaterials={asset.preserveMaterials}
        regions={noRegions}
        showRegions={false}
        orbitOptions={orbitOptions}
        interactionMode="rotation-only"
        reducedMotion={reducedMotion}
        command={command}
        label={`Interactive 3D model of ${asset.label}`}
        onSelect={ignoreSelection}
        onContextLost={() => loader.contextLost()}
        onError={message => { loader.reset(); setLoad({ status: "error", message }); }}
      />
    </div>
    <div className="home-model-view-controls" aria-label="Rotation controls">
      <button type="button" onClick={() => setCommand({ type: "left" })}>Rotate left</button>
      <button type="button" onClick={() => setCommand({ type: "right" })}>Rotate right</button>
      <button type="button" onClick={() => setCommand({ type: "reset" })}>Reset view</button>
    </div>
  </>;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import StudioViewport from "@/components/anatomy-studio/StudioViewport";
import { createOrganLoader } from "@/lib/anatomy-studio/loader.mjs";
import { disposeModel, parseModel } from "@/lib/anatomy-studio/model-scene.mjs";
import { molecularViews } from "@/lib/anatomy-studio/molecular-views.mjs";
import { initialSelection } from "@/lib/anatomy-studio/selection.mjs";

const selection = initialSelection();
const noRegions = [];
const ignoreSelection = () => {};
const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };

export default function InlineModelViewport({ asset, poster, exploration, guidedView, enableZoom }) {
  const [load, setLoad] = useState({ status: "idle" });
  const [command, setCommand] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const loader = useMemo(() => createOrganLoader({ parse: async (bytes, entry) => {
    const model = await parseModel(bytes, entry);
    try {
      const modes = molecularViews(entry, model);
      const initial = modes?.find(view => view.id === entry.viewProfile.molecularViews.initial) ?? modes?.[0];
      if (initial) model.userData.inlineHidden = initial.hidden;
      return model;
    } catch (error) { disposeModel(model); throw error; }
  }, dispose: disposeModel, notify: setLoad }), []);
  const orbitOptions = useMemo(() => ({ ...asset.viewProfile, enableZoom, enablePan: false }), [asset, enableZoom]);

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
      {failed && <p role="status" className="inline-studio-view-status">3D preview unavailable.</p>}
    </>;
  }

  function onKeyDown(event) {
    const zoomCommand = event.key === '-' ? 'out' : ['+', '='].includes(event.key) ? 'in' : null;
    const type = directions[event.key] ?? (enableZoom ? zoomCommand : null);
    if (!type || event.altKey || event.ctrlKey || event.metaKey || (event.shiftKey && event.key !== '+')) return;
    event.preventDefault();
    setCommand({ type });
  }

  return (
    <div
      className={guidedView ? "inline-studio-viewport inline-studio-viewport--guided" : "inline-studio-viewport"}
      tabIndex={guidedView ? undefined : 0}
      role="group"
      aria-label={guidedView ? `Guided 3D model of ${asset.label}` : `${asset.label}. Drag or use the arrow keys to rotate.${enableZoom ? ' Scroll to zoom or press plus and minus.' : ''}`}
      onKeyDown={guidedView ? undefined : onKeyDown}
    >
      <StudioViewport
        model={load.model}
        structures={asset.structures}
        selection={selection}
        preserveMaterials={asset.preserveMaterials}
        regions={exploration?.regions ?? noRegions}
        selectedRegion={exploration?.selectedRegion}
        onSelectRegion={exploration?.onSelectRegion}
        showRegions={Boolean(exploration?.regions.length)}
        orbitOptions={orbitOptions}
        guidedView={guidedView}
        interactionMode={enableZoom ? "standard" : "rotation-only"}
        astronomy={asset.astronomy}
        fallbackPoster={asset.fallbackPoster}
        hiddenLayerNames={load.model.userData.inlineHidden ?? asset.viewProfile?.proteinContext?.layerNames}
        lighting={asset.lighting}
        reducedMotion={reducedMotion}
        command={command}
        label={`Interactive 3D model of ${asset.label}`}
        onSelect={ignoreSelection}
        onContextLost={() => loader.contextLost()}
        onError={message => { loader.reset(); setLoad({ status: "error", message }); }}
      />
    </div>
  );
}

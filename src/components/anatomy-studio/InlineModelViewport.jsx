"use client";

import { useEffect, useMemo, useState } from "react";
import StudioViewport from "@/components/anatomy-studio/StudioViewport";
import { createOrganLoader } from "@/lib/anatomy-studio/loader.mjs";
import { disposeModel, parseModel } from "@/lib/anatomy-studio/model-scene.mjs";
import { initialSelection } from "@/lib/anatomy-studio/selection.mjs";

const selection = initialSelection();
const noRegions = [];
const ignoreSelection = () => {};
const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };

export default function InlineModelViewport({ asset, poster, exploration }) {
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
      {failed && <p role="status" className="inline-studio-view-status">3D preview unavailable.</p>}
    </>;
  }

  function onKeyDown(event) {
    const type = directions[event.key];
    if (!type || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    setCommand({ type });
  }

  return (
    <div
      className="inline-studio-viewport"
      tabIndex={0}
      role="group"
      aria-label={`${asset.label}. Drag or use the arrow keys to rotate.`}
      onKeyDown={onKeyDown}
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
        interactionMode="rotation-only"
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

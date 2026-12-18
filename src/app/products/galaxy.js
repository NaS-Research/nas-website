import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { createOrganLoader } from "@/lib/anatomy-studio/loader.mjs";
import { parseModel, disposeModel } from "@/lib/anatomy-studio/model-scene.mjs";
import { MILKY_WAY_EDGE_CAMERA } from "@/lib/anatomy-studio/milky-way-views.mjs";

const poses = {above: {az: 57, elev: 33}, edge: MILKY_WAY_EDGE_CAMERA};
const rad = Math.PI / 180;

export function mountGalaxy(canvas, asset, initial, report) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: "low-power", preserveDrawingBuffer: true });
  const camera = new PerspectiveCamera(30, 1, .05, 160);
  const scene = new Scene();
  let model, frame, pose = initial, yaw = 0, pitch = 0;
  function draw() {
    frame = 0;
    if (!model || !canvas.clientWidth || !canvas.clientHeight) return;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const w = Math.min(1200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    const h = Math.round(w / aspect);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    // Match both views in physical scale. Only the camera moves around the volume.
    const width = Math.max(38, 21 * aspect);
    const focal = w * 49 / 36;
    camera.aspect = aspect;
    camera.fov = 2 * Math.atan(h / (2 * focal)) / rad;
    camera.updateProjectionMatrix();
    camera.position.setFromSphericalCoords(width * 49 / 36, (90 - poses[pose].elev - pitch) * rad, (poses[pose].az + yaw) * rad);
    camera.lookAt(0, 0, 0);
    model.traverse(node => {
      if (!node.isPoints) return;
      node.material.uniforms.focalPixels.value = focal;
      node.material.uniforms.pointEnergy.value = Math.max(.22, Math.min(1, (w / 900) ** 1.35));
    });
    renderer.render(scene, camera);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  const loader = createOrganLoader({parse: parseModel, dispose: disposeModel, notify(event) {
    if (event.status === "ready") {
      model = event.model;
      scene.add(model);
      draw();
      report("ready");
    } else if (event.status !== "loading") report("error");
  }});
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  function lost() { report("error"); }
  canvas.addEventListener("webglcontextlost", lost);
  loader.load(asset);
  return {
    reset(next) { pose = next; yaw = pitch = 0; schedule(); },
    turn(x, y) { yaw += x; pitch = Math.min(33, Math.max(-33, pitch + y)); schedule(); },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      loader.dispose();
      renderer.dispose();
    },
  };
}

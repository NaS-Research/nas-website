import {
  AmbientLight, Box3, DirectionalLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createOrganLoader } from "./anatomy-studio/loader.mjs";
import { disposeModel, parseModel } from "./anatomy-studio/model-scene.mjs";
import assets from "./studio-announcement-models.json";

function addLight(scene, intensity, position) {
  const light = new DirectionalLight(0xffffff, intensity);
  light.position.set(...position);
  scene.add(light);
}

export default function mountAnnouncementModel(host) {
  const asset = assets[host.dataset.announcementModel];
  const surface = host.querySelector(".announcement-model__surface");
  const status = host.querySelector(".announcement-model__status span");
  const fallback = host.querySelector(".announcement-model__fallback");
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  } catch {
    status.textContent = "3D preview is unavailable here.";
    fallback.hidden = false;
    return () => { status.textContent = ""; fallback.hidden = true; };
  }

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000);
  const scene = new Scene();
  scene.add(new AmbientLight(0xffffff, .65));
  addLight(scene, 1.6, [2, 3, 4]);
  addLight(scene, .5, [-3, 1, -2]);
  const camera = new PerspectiveCamera(36, 1, .01, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  // Keep native vertical scrolling and browser zoom. OrbitControls handles a two-finger pinch.
  const keepPageWheel = event => event.stopImmediatePropagation();
  canvas.addEventListener("wheel", keepPageWheel, { capture: true, passive: true });

  let disposed = false;
  let model;
  let fitDistance;
  const center = new Vector3();
  const offset = new Vector3();
  const draw = () => { if (model && !disposed) renderer.render(scene, camera); };
  const resize = () => {
    const width = Math.max(1, surface.clientWidth);
    const height = Math.max(1, surface.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };
  function reset() {
    if (!model) return;
    const bounds = new Box3().setFromObject(model);
    const size = bounds.getSize(new Vector3());
    bounds.getCenter(center);
    const direction = new Vector3(...(asset.viewProfile?.frontDirection ?? [0, 0, 1])).normalize();
    // Fit the model without altering its geometry, including on a portrait viewport.
    const tangent = Math.tan(camera.fov * Math.PI / 360);
    fitDistance = 1.22 * Math.max(size.y / 2, size.x / (2 * camera.aspect)) / tangent + size.z / 2;
    controls.minDistance = fitDistance * .42;
    controls.maxDistance = fitDistance * 2.2;
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(direction, fitDistance);
    controls.update();
    draw();
  }
  function command(action) {
    if (!model) return;
    if (action === "reset") { reset(); return; }
    offset.copy(camera.position).sub(controls.target);
    if (action === "left" || action === "right") {
      offset.applyAxisAngle(camera.up, (action === "right" ? 1 : -1) * Math.PI / 9);
    } else {
      const next = offset.length() * (action === "in" ? .82 : 1 / .82);
      offset.setLength(Math.max(fitDistance * .42, Math.min(fitDistance * 2.2, next)));
    }
    camera.position.copy(controls.target).add(offset);
    controls.update();
    draw();
  }
  const focusSurface = () => surface.focus({ preventScroll: true });
  surface.addEventListener("pointerdown", focusSurface);
  const onKey = event => {
    if (event.target !== surface || event.altKey || event.ctrlKey || event.metaKey) return;
    const action = { ArrowLeft: "left", ArrowRight: "right", "+": "in", "=": "in", "-": "out", Home: "reset" }[event.key];
    if (!action) return;
    event.preventDefault();
    command(action);
  };
  controls.addEventListener("change", draw);

  surface.addEventListener("keydown", onKey);
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(surface);

  const loader = createOrganLoader({
    parse: parseModel,
    dispose: disposeModel,
    notify(load) {
      if (disposed) return;
      if (load.status === "ready") {
        model = load.model;
        scene.add(model);
        surface.append(canvas);
        resize();
        reset();
        host.dataset.modelReady = "true";
        status.textContent = "";
        fallback.hidden = true;

      } else if (["error", "context-lost", "blocked"].includes(load.status)) {
        if (model) scene.remove(model);
        model = undefined;
        canvas.remove();
        delete host.dataset.modelReady;

        status.textContent = "3D preview is unavailable here.";
        fallback.hidden = false;
      } else if (load.status === "loading") {
        status.textContent = "Loading 3D model…";
      }
    },
  });
  const onContextLost = event => { event.preventDefault(); loader.contextLost(); };
  canvas.addEventListener("webglcontextlost", onContextLost);
  loader.load(asset);

  return () => {
    disposed = true;
    if (model) scene.remove(model);
    loader.dispose();
    sizeObserver.disconnect();

    surface.removeEventListener("keydown", onKey);
    surface.removeEventListener("pointerdown", focusSurface);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("wheel", keepPageWheel, true);
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    delete host.dataset.modelReady;
    status.textContent = "";
    fallback.hidden = true;

  };
}

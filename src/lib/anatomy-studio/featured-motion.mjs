import { Quaternion, Spherical, Vector3 } from 'three';

// Auto motion is opt-in. Only Studio profiles with an authored body or
// a dedicated camera renderer participate, never guessing an axis.
export function hasFeaturedMotion(asset) {
  const profile = asset.viewProfile;
  return Boolean(asset.astronomy && profile && (
    (profile.solarMotion?.hours && profile.spinAxis) ||
    profile.volumetricGalaxy || profile.blackHoleLensing || profile.activeComet
  ));
}

// OrbitControls moves the observer, never the body. Return in the same
// camera-up frame, taking the short way around the azimuth seam. Keep
// zoom, target, authored roll, body phase and any cloud pivot untouched.
export function returnToOpening(camera, orbit, direction) {
  const up = new Quaternion().setFromUnitVectors(camera.up.clone().normalize(), new Vector3(0, 1, 0));
  const offset = camera.position.clone().sub(orbit.target);
  const from = new Spherical().setFromVector3(offset.applyQuaternion(up));
  const to = new Spherical().setFromVector3(new Vector3(...direction).applyQuaternion(up));
  const delta = to.theta - from.theta;
  const yaw = Math.atan2(Math.sin(delta), Math.cos(delta));
  const inverse = up.invert();
  const pose = from.clone();
  const duration = Math.max(.65, Math.hypot(yaw, to.phi - from.phi) * .65);
  let elapsed = 0;
  return seconds => {
    elapsed += Math.min(.05, Math.max(0, seconds));
    const t = Math.min(1, elapsed / duration);
    const blend = t * t * (3 - 2 * t);
    pose.theta = from.theta + yaw * blend;
    pose.phi = from.phi + (to.phi - from.phi) * blend;
    camera.position.copy(offset.setFromSpherical(pose).applyQuaternion(inverse)).add(orbit.target);
    return t === 1;
  };
}

// Use the existing render loop as the clock. No idle frames or polling.
export function watchFeaturedMotion(element, change, host = window, {recoverOnStart = false} = {}) {
  const doc = element.ownerDocument;
  const pointers = new Set();
  let visible = !host.IntersectionObserver;
  let timer, start, disposed = false;
  let manipulated = recoverOnStart, recover;
  const speed = (camera, orbit, direction, seconds, onReturn) => {
    if (start == null) return 0;
    if (manipulated && camera && orbit && direction) {
      if (!recover) recover = returnToOpening(camera, orbit, direction);
      if (recover(seconds)) {
        onReturn?.();
        manipulated = false;
        recover = null;
        start = host.performance.now();
      }
      return 0;
    }
    const t = Math.min(1, Math.max(0, (host.performance.now() - start) / 1200));
    return t * t * (3 - 2 * t);
  };
  function pause() {
    host.clearTimeout(timer);
    if (start == null) return;
    start = null;
    change(null);
  }
  function resume() {
    pause();
    if (disposed || !visible || doc.hidden || pointers.size) return;
    timer = host.setTimeout(() => {
      start = host.performance.now();
      change(speed);
    }, 450);
  }
  function manipulate() {
    manipulated = true;
    recover = null;
    resume();
  }
  function down(event) {
    if (event.target?.closest?.('button,summary,input')) return;
    pointers.add(event.pointerId);
    manipulated = true;
    recover = null;
    pause();
  }
  function release(event) {
    if (pointers.delete(event.pointerId) && !pointers.size) resume();
  }
  function reset() {
    pointers.clear();
    resume();
  }
  function key(event) {
    if (event.target?.closest?.('button,summary,input')) return;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(event.key)) manipulate();
  }
  const observer = host.IntersectionObserver && new host.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    resume();
  });
  observer?.observe(element);
  const events = [
    [element, 'pointerdown', down], [host, 'pointerup', release],
    [host, 'pointercancel', release], [element, 'lostpointercapture', release],
    [element, 'wheel', manipulate], [element, 'keydown', key],
    [host, 'blur', reset], [doc, 'visibilitychange', reset],
  ];
  for (const [target, type, listener] of events) {
    target.addEventListener(type, listener, { capture: true, passive: true });
  }
  resume();
  return () => {
    disposed = true;
    observer?.disconnect();
    for (const [target, type, listener] of events) target.removeEventListener(type, listener, true);
    pause();
  };
}

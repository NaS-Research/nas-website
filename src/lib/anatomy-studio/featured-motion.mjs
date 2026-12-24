// Auto motion is opt-in. Only Studio profiles with an authored body or
// a dedicated camera renderer participate, never guessing an axis.
export function hasFeaturedMotion(asset) {
  const profile = asset.viewProfile;
  return Boolean(asset.astronomy && profile && (
    (profile.solarMotion?.hours && profile.spinAxis) ||
    profile.volumetricGalaxy || profile.blackHoleLensing || profile.activeComet
  ));
}

// Use the existing render loop as the clock. No idle frames or polling.
export function watchFeaturedMotion(element, change, host = window) {
  const doc = element.ownerDocument;
  const pointers = new Set();
  let visible = !host.IntersectionObserver;
  let timer, start, disposed = false;
  const speed = () => {
    if (start == null) return 0;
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
  function down(event) {
    pointers.add(event.pointerId);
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
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(event.key)) resume();
  }
  const observer = host.IntersectionObserver && new host.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    resume();
  });
  observer?.observe(element);
  const events = [
    [element, 'pointerdown', down], [host, 'pointerup', release],
    [host, 'pointercancel', release], [element, 'lostpointercapture', release],
    [element, 'wheel', resume], [element, 'keydown', key],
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

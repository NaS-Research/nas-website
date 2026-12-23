// Diagram time and distances are chosen for teaching, not measurements.
export const pulseDuration = 2300;
export const cellPeriod = 230;
export const cellStep = 23;

function smooth(x) {
  const t = Math.max(0, Math.min(1, x));
  return t*t*t*(10+t*(-15+6*t));
}

// Keep an almost even speed between a gentle launch and arrival. Each
// point on the wall distends, then recoils as the broader tail passes.
export function pulseFrame(elapsed) {
  const t = Math.max(0, Math.min(1, elapsed / pulseDuration));
  const travel = t - 0.78 * Math.sin(2*Math.PI*t) / (2*Math.PI);
  const center = 42 + 376*travel;
  const strength = smooth(t/0.21)*smooth((1-t)/0.24);
  const height = x => {
    const z = (x-center)/(x<center ? 49 : 34);
    return 16 * strength * Math.exp(-0.5*z*z) * smooth(x/40) * smooth((460-x)/40);
  };

  // One curve drives both walls, their highlights and the fluid between
  // them. Horizontal tangents at both ends prevent a cut-off crest.
  let wall = "M0 39";
  let y = 39;
  for (let x=10; x<=460; x+=10) {
    const next = 39-height(x);
    wall += " Q"+(x-10)+" "+y.toFixed(2)+" "+(x-5)+" "+((next+y)/2).toFixed(2);
    y = next;
  }
  wall += " Q460 39 460 39";
  return {wall, center, strength, drift:cellStep*smooth(t)};
}

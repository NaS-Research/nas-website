// All values are normalized for teaching, not clinical measurements.
export const STEPS = 120;
export const CYCLE_MS = 1700;
export const SLOW_END = 0.78;
export const START = 0.14;

const smoothstep = (t) => t * t * (3 - 2 * t);

export function positionAt(pattern, phase) {
  if (pattern === 'pendular') return Math.sin(2 * Math.PI * phase);
  if (phase < SLOW_END) return 1 - 2 * smoothstep(phase / SLOW_END);
  return -1 + 2 * smoothstep((phase - SLOW_END) / (1 - SLOW_END));
}

export function phaseLabel(pattern, phase) {
  if (pattern === 'pendular') return 'Even back-and-forth motion';
  return phase < SLOW_END ? 'Slow drift' : 'Quick correction';
}

// Positive displacement means the patient's right, which appears on the viewer's left.
export const viewerOffset = (displacement) => -22 * displacement;

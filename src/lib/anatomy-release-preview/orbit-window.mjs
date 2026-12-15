const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function frontOrbitWindow(profile) {
 const fullYaw = profile?.kind === 'bounded-pitch-orbit';
 if (!fullYaw && profile?.kind !== 'front-cutaway-orbit') return null;

 const direction = profile.frontDirection;
 if (!Array.isArray(direction) || direction.length !== 3 ||
     !direction.every(Number.isFinite) || Math.hypot(...direction) === 0) {
  throw Error('A verified nonzero front direction is required.');
 }

 const theta = Math.atan2(direction[0], direction[2]);
 const phi = Math.acos(clamp(direction[1] / Math.hypot(...direction), -1, 1));
 const horizontal = profile.horizontalHalfAngle;
 const vertical = profile.verticalHalfAngle;
 if (fullYaw && !(vertical >= 0 && vertical <= Math.PI / 4)) {
  throw Error('The orbit pitch must stay within 45 degrees of its front direction.');
 }
 if (!fullYaw && !(horizontal > 0 && horizontal <= Math.PI / 6 && vertical >= 0 && vertical <= Math.PI / 18)) {
  throw Error('Front-only orbit exceeds its admitted range.');
 }

 return Object.freeze({
  theta,
  phi,
  minTheta: fullYaw ? -Infinity : theta - horizontal,
  maxTheta: fullYaw ? Infinity : theta + horizontal,
  minPhi: Math.max(.01, phi - vertical),
  maxPhi: Math.min(Math.PI - .01, phi + vertical),
 });
}

export function clampFrontOrbit(spherical, window) {
 if (!window) return spherical;
 return {
  ...spherical,
  theta: clamp(spherical.theta, window.minTheta, window.maxTheta),
  phi: clamp(spherical.phi, window.minPhi, window.maxPhi),
 };
}

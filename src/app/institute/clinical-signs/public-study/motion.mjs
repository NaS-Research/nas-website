// The frontal camera sees the patient's right on the viewer's left.
// These values describe the illustrative animation, not clinical measurements.
export const STEPS=102, CYCLE_MS=1700, SLOW_END=96/STEPS, START_PHASE=48/STEPS, YAW_DEGREES=17.5;
export function displacement(phase){
  const t=Math.min(1,Math.max(0,phase));
  if(t<SLOW_END)return 1-2*t/SLOW_END;
  // Match the two asymmetric Bézier handles in the original eye actions.
  const u=(t-SLOW_END)/(1-SLOW_END), p=1-u;
  return -p*p*p-3*.84*p*p*u+3*.98*p*u*u+u*u*u;
}
export const phaseLabel=phase=>phase<SLOW_END?'Slow drift · patient left':'Quick phase · patient right';
export function eyeYaw(phase, offset=0){
  return -(YAW_DEGREES*displacement(phase)+offset)*Math.PI/180;
}

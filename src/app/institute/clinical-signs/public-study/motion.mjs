// Positive yaw means patient-right. The frontal camera sees that on its left.
// Cycle and amplitude are intentionally schematic, not measured clinical values.
export const STEPS=120, CYCLE_MS=1700, SLOW_END=.78, START_PHASE=SLOW_END/2, YAW_DEGREES=21;
const smooth=t=>t*t*(3-2*t);
const clamp=t=>Math.min(1,Math.max(0,t));
export function displacement(phase){
  const t=clamp(phase);
  if(t<SLOW_END)return 1-2*smooth(t/SLOW_END);
  return -1+2*smooth((t-SLOW_END)/(1-SLOW_END));
}
export const phaseLabel=phase=>phase<SLOW_END?'Slow drift · patient left':'Quick phase · patient right';
export function eyeYaw(phase, offset=0){
  return -(YAW_DEGREES*displacement(phase)+offset)*Math.PI/180;
}

// Periods are magnitudes. The established scene spin direction is the only
// signed input, so an inverted local/parent pole cannot reverse twice.
const hoursPerDay=24;
const nasaPlanets='https://ssd.jpl.nasa.gov/planets/phys_par.html';
const nasaPlanetary=days=>period(days*hoursPerDay,nasaPlanets,'NASA/JPL · Sidereal rotation periods');
const galilean='https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html';
const moon=(days,source=galilean,label='NASA · Synchronous rotation and orbital period')=>period(days*hoursPerDay,source,label);
const period=(hours,source,label,note)=>Object.freeze({hours,source,label,note});
export const SOLAR_ROTATION=Object.freeze({
 sun:period(25*hoursPerDay,'https://science.nasa.gov/sun/facts/','NASA · Solar rotation','The Sun is not rigid. This static-texture model uses the approximate equatorial rate; the real poles rotate more slowly.'),
 mercury:nasaPlanetary(58.6462),
 venus:nasaPlanetary(243.018),
 earth:nasaPlanetary(.99726968),
 mars:nasaPlanetary(1.02595676),
 jupiter:nasaPlanetary(.41354),
 saturn:nasaPlanetary(.44401),
 uranus:nasaPlanetary(.71833),
 neptune:nasaPlanetary(.67125),
 pluto:nasaPlanetary(6.3872),
 moon:moon(27.3,'https://science.nasa.gov/moon/moon-phases/','NASA · The Moon’s synchronous rotation'),
 io:moon(1.769138),
 europa:moon(3.551181),
 ganymede:moon(7.154553),
 callisto:moon(16.689017),
 titan:period(15*hoursPerDay+22,'https://science.nasa.gov/saturn/moons/titan/facts/','NASA · Titan’s synchronous rotation'),
 charon:moon(6.3872,'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html','NASA · Charon’s sidereal period'),
 enceladus:moon(1.37021808,'https://ssd.jpl.nasa.gov/sats/elem/','NASA/JPL · Enceladus’s sidereal period'),
 triton:moon(5.87685408,'https://doi.org/10.1093/mnras/stv2116','Emelyanov & Samorodov · Triton’s sidereal period'),
 ceres:period(9.08,'https://solarsystem.nasa.gov/system/downloadable_items/2740_Dawn_overview.pdf#page=2','NASA/JPL · Dawn mission rotation data'),
 vesta:period(5.342,'https://ntrs.nasa.gov/api/citations/20140000992/downloads/20140000992.pdf#page=2','NASA · Dawn/Vesta rotation data'),
 bennu:period(4.3,'https://science.nasa.gov/solar-system/asteroids/101955-bennu/facts/','NASA · Bennu’s rotation'),
});

export const SOLAR_DISPLAY_MINUTES_PER_SECOND=15;
export const SOLAR_CAMERA_ORBIT_RADIANS_PER_SECOND=Math.PI/300; // 0.6°/s, a viewing motion only.
const maxStep=.05;
export function solarMotionDelta(periodHours,localDirection,deltaSeconds,gain=1){
 const seconds=Math.min(maxStep,Math.max(0,deltaSeconds))*gain;
 return {
  bodyRadians:2*Math.PI*(SOLAR_DISPLAY_MINUTES_PER_SECOND/60)*seconds/periodHours*localDirection,
  cameraRadians:SOLAR_CAMERA_ORBIT_RADIANS_PER_SECOND*seconds,
 };
}
export function solarPeriodLabel(hours){
 const digits=hours>=48?2:hours<24?2:1;
 const numeric=hours>=48?hours/hoursPerDay:hours;
 return `${Number(numeric.toFixed(digits))} ${hours>=48?'Earth days':'hours'}`;
}

import {Euler,Quaternion,Vector3} from 'three';
import {earthSunPosition} from './earth-light.mjs';
import {saturnSunPosition} from './saturn-light.mjs';
import {SOLAR_ROTATION} from './solar-motion.mjs';

// +Y is the normal to the reference plane, not the camera's screen up.
// Tilt azimuth and opening longitude are presentation choices, not ephemerides.
const radial=(x,y,z)=>Object.freeze([x,y,z]);
const up=radial(0,1,0);
const orbit='orbit around the Sun';
const localOrbit=parent=>`orbit around ${parent}`;
const fact=name=>`https://nssdc.gsfc.nasa.gov/planetary/factsheet/${name}fact.html`;
const tilt=(degrees,reference,source,options={})=>Object.freeze({degrees,reference,source,...options});

export const ASTRONOMY_SPIN=Object.freeze({
 sun:tilt(7.25,"Earth's orbit (ecliptic)",'https://science.nasa.gov/sun/facts/',{approximate:true,staticSurface:true}),
 mercury:tilt(.034,orbit,fact('mercury'),{baked:'x'}),
 venus:tilt(177.36,orbit,fact('venus'),{baked:'z',direction:-1}),
 earth:tilt(23.44,orbit,fact('earth'),{sun:earthSunPosition}),
 mars:tilt(25.19,orbit,fact('mars')),
 jupiter:tilt(3.13,orbit,fact('jupiter'),{baked:'x'}),
 saturn:tilt(26.73,orbit,fact('saturn'),{baked:'z',retireArtistPose:true}),
 uranus:tilt(97.77,orbit,fact('uranus'),{baked:'uranus',direction:-1}),
 neptune:tilt(28.32,orbit,fact('neptune'),{baked:'z'}),
 moon:tilt(6.68,localOrbit('Earth'),fact('moon')),
 // These are local-orbit nominal display values, not Jovicentric equatorial
 // inclinations or an assertion about the instantaneous axial orientation.
 io:tilt(.0022,localOrbit('Jupiter'),'https://doi.org/10.1126/sciadv.adl4741',{approximate:true}),
 europa:tilt(.1,localOrbit('Jupiter'),'https://doi.org/10.1016/j.icarus.2012.05.020',{baked:'z',approximate:true}),
 // Ganymede's approximately .031° is a nominal solid-body amplitude (Baland
 // et al. Table 4), not an instant pole estimate or the .098° Laplace tilt.
 ganymede:tilt(.031,localOrbit('Jupiter'),'https://doi.org/10.1016/j.icarus.2012.05.020',{approximate:true}),
 // Cassini RADAR measured tilt relative to Titan's orbit around Saturn.
 titan:tilt(.3,localOrbit('Saturn'),'https://pubs.usgs.gov/publication/70000533',{approximate:true}),
 // A nominal predicted offset from Callisto's own orbit normal, not its
 // inclination to Jupiter's equator or an epoch-specific measurement.
 callisto:tilt(.13,localOrbit('Jupiter'),'https://pmc.ncbi.nlm.nih.gov/articles/PMC11797539/',{approximate:true}),
 // Show the synchronized spin axis in the local Pluto–Charon frame;
 // nominally aligned, not the binary's retrograde Solar System pole.
 charon:tilt(0,localOrbit('Pluto'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html',{approximate:true}),
 // Cassini constrains Enceladus to within 0.05 degrees of its local orbit normal.
 enceladus:tilt(0,localOrbit('Saturn'),'https://elib.dlr.de/89471/',{approximate:true}),
 // Use the north-facing local orbit normal as the viewer reference, not angular
 // momentum or Neptune’s equator. Triton’s synchronous spin is about −Y:
 // the approved GLB’s geographic +Y pole is already aligned.
 triton:tilt(180,'north-facing normal of the local orbit around Neptune','https://ntrs.nasa.gov/api/citations/20030022784/downloads/20030022784.pdf#page=4',{approximate:true,baked:'z',direction:-1}),
 ceres:tilt(4.02,orbit,'https://doi.org/10.1002/2016GL072250',{approximate:true}),
 // Pluto and Bennu's body-fixed +Y is the positive/right-hand rotation pole,
 // which points down in these scenes. Do not reverse the spin a second time.
 pluto:tilt(119.51,orbit,fact('pluto'),{baked:'z'}),
 // OSIRIS-REx encounter solution: 177.6 ± 0.11°; the archive's OLA +Z
 // convention points along angular momentum, opposite geographic north.
 bennu:tilt(177.6,orbit,'https://pmc.ncbi.nlm.nih.gov/articles/PMC6557581/',{
  bodyFrameSource:'https://sbnarchive.psi.edu/pds4/orex/orex.altimetry/document/altimetry_sis.pdf#page=36',
 }),
 vesta:tilt(27.46,orbit,'https://doi.org/10.1016/j.icarus.2013.07.019',{approximate:true}),
});

export const SATURN_LEGACY_ARTIST_POSE=radial(.63,0,-.14);
const radians=degrees=>degrees*Math.PI/180;
const frozenVector=(xyz,q)=>Object.freeze(new Vector3(...xyz).applyQuaternion(q).toArray());
const defaultDirection=radial(0,0,1);

// Axis in *subject local space*, after accounting for transforms inside the
// GLB, but before any optional runtime pose on the subject's parent.
export function withAstronomySpin(id, profile={}) {
 const spec=ASTRONOMY_SPIN[id];
 if(!spec) return profile;
 const {degrees,baked}=spec;
 const solarMotion=SOLAR_ROTATION[id];
 const spinDirection=spec.direction??1;
 const visualTilt=radians(spinDirection===-1 ? 180-degrees : degrees);
 const spinAxis=baked==='uranus'
  ? radial(0,Math.cos(visualTilt),Math.sin(visualTilt))
  : baked==='x' ? radial(0,Math.cos(visualTilt),-Math.sin(visualTilt))
  : baked==='z' ? radial(Math.sin(visualTilt),Math.cos(visualTilt),0)
  : up;
 if(spec.retireArtistPose){
  // Saturn's ring-system already has its measured 26.73° pose in the GLB.
  // Move the approved observation direction and Sun into that unwrapped frame,
  // rather than turning the body again. Use orbital north as the camera up.
  const {modelTilt,...untwisted}=profile;
  const correction=new Quaternion().setFromEuler(new Euler(...SATURN_LEGACY_ARTIST_POSE)).invert();
  return Object.freeze({...untwisted,spinAxis,spinDirection,solarMotion,desktopFitMargin:.96,fitLegacyTilt:SATURN_LEGACY_ARTIST_POSE,
   openingDirection:frozenVector(profile.openingDirection??defaultDirection,correction),
   naturalSunPosition:frozenVector(profile.naturalSunPosition??saturnSunPosition,correction),
  });
 }
 if(baked) return Object.freeze({...profile,spinAxis,spinDirection,solarMotion});
 // For body-fixed transports, pose only the parent. Carry the previously
 // approved viewing direction and key light with it, preserving the pictured
 // hemisphere and local Sun incidence without hiding the physical tilt in roll.
 const modelTilt=radial(0,0,-visualTilt);
 const pose=new Quaternion().setFromEuler(new Euler(...modelTilt));
 const sun=profile.naturalSunPosition??spec.sun;
 return Object.freeze({...profile,modelTilt,spinAxis,spinDirection,solarMotion,
  openingDirection:frozenVector(profile.openingDirection??defaultDirection,pose),
  ...(sun?{naturalSunPosition:frozenVector(sun,pose)}:{}),
 });
}

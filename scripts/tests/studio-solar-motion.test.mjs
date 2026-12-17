import test from 'node:test';
import assert from 'node:assert/strict';
import {Quaternion, Vector3} from 'three';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {SOLAR_ROTATION,SOLAR_DISPLAY_MINUTES_PER_SECOND,solarMotionDelta,solarPeriodLabel} from '../../src/lib/anatomy-studio/solar-motion.mjs';

const model=id=>PUBLIC_STUDIO_MODELS.find(model=>model.id===id);
test('published bodies get cited sidereal periods; no fabricated period for the comet illustration',()=>{
 for(const entry of PUBLIC_STUDIO_MODELS){
  const motion=entry.viewProfile?.solarMotion;
  if(entry.id==='active-comet'){
   assert.equal(entry.viewProfile?.activeComet,true);
   assert.equal(motion,undefined,entry.id);
   assert.equal(SOLAR_ROTATION[entry.id],undefined,entry.id);
  } else if(entry.taxonomy?.systems?.includes('Solar system')){
   assert.equal(motion,SOLAR_ROTATION[entry.id]);
   assert(motion.hours>0&&motion.source.startsWith('https:'));
  } else assert.equal(motion,undefined,entry.id);
 }
});
test('one global 15-minute display clock preserves true signed-body rate ratios and caps a suspended frame',()=>{
 assert.equal(SOLAR_DISPLAY_MINUTES_PER_SECOND,15);
 const earth=solarMotionDelta(SOLAR_ROTATION.earth.hours,1,.025);
 const jupiter=solarMotionDelta(SOLAR_ROTATION.jupiter.hours,1,.025);
 const venus=solarMotionDelta(SOLAR_ROTATION.venus.hours,-1,.025);
 assert(venus.bodyRadians<0);
 assert(Math.abs(jupiter.bodyRadians/earth.bodyRadians-SOLAR_ROTATION.earth.hours/SOLAR_ROTATION.jupiter.hours)<1e-12);
 assert(earth.bodyRadians>80*Math.abs(venus.bodyRadians));
 assert.equal(venus.cameraRadians,jupiter.cameraRadians);
 assert.deepEqual(solarMotionDelta(24,1,8),solarMotionDelta(24,1,.05));
 assert.equal(solarPeriodLabel(SOLAR_ROTATION.venus.hours),'243.02 Earth days');
});
test('rotation respects existing inverted axes without a second sign flip; Neptune retains its cloud-only node',()=>{
 for(const [id,multiplier] of [['venus',-1],['uranus',-1],['triton',-1],['pluto',1],['bennu',1]]){
  const p=model(id).viewProfile;
  const angle=solarMotionDelta(p.solarMotion.hours,p.spinDirection,.05).bodyRadians;
  assert.equal(p.spinDirection,multiplier,id);
  assert.equal(Math.sign(angle),multiplier,id);
  const axis=new Vector3(...p.spinAxis);
  const q=new Quaternion().setFromAxisAngle(axis,angle);
  assert(axis.clone().applyQuaternion(q).distanceTo(axis)<1e-10,id);
 }
 assert.equal(model('neptune').viewProfile.spinTarget,'neptune-cloud-turntable');
});

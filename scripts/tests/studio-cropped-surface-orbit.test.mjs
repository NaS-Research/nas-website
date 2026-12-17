import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {guardCroppedSurfaceOrbit} from '../../src/lib/anatomy-studio/cropped-surface-orbit.mjs';
const floor=-1.78;
const P=(x,y,z)=>({x,y,z});
const radius=(p,t)=>Math.hypot(p.x-t.x,p.y-t.y,p.z-t.z);
test('all side azimuths and the dorsal/palmar views remain exactly reachable',()=>{
 for(const z of [-9,9]) for(const x of [-2,0,2]) {
  const eye=P(x,.3,z),aim=P(0,0,0);
  assert.deepEqual(Object.keys(guardCroppedSurfaceOrbit(eye,aim,floor)),['maxPolarAngle']);
 }
 assert.deepEqual(PUBLIC_STUDIO_MODELS.filter(m=>m.viewProfile?.cropCameraMinimumY!==undefined).map(m=>[m.id,m.viewProfile.cropCameraMinimumY]),[['hand-and-forearm',floor]]);
});
test('negative pitch, extreme pans and zoom cannot expose the artificial underside',()=>{
 for(const y of [-26,-6,-2.01,-1.7,.5]) for(const z of [-23,-4.7,0,4.7,23]) for(const target of [P(0,0,0),P(.8,-8,.3),P(0,5,0)]) {
  const eye=P(.5,y,z),guard=guardCroppedSurfaceOrbit(eye,target,floor,.7);
  const position=guard.y===undefined?eye:guard, aim=P(target.x,guard.targetY??target.y,target.z);
  assert(position.y>=floor-1e-10);
  assert(aim.y>=floor+.025-1e-10);
  assert(Math.abs(radius(position,aim)-radius(eye,target))<1e-8);
  assert(Number.isFinite(guard.maxPolarAngle));
 }
});

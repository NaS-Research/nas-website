import assert from 'node:assert/strict';
import test from 'node:test';
import {Euler,Quaternion,Vector3} from 'three';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {ASTRONOMY_SPIN} from '../../src/lib/anatomy-studio/astronomy-spin.mjs';
import {saturnSunPosition} from '../../src/lib/anatomy-studio/saturn-light.mjs';
import {earthSunPosition} from '../../src/lib/anatomy-studio/earth-light.mjs';

const bodyNorth=new Vector3(0,1,0);
const table={
 sun:7.25,mercury:.034,venus:177.36,earth:23.44,mars:25.19,jupiter:3.13,saturn:26.73,uranus:97.77,neptune:28.32,
 moon:6.68,io:.0022,europa:.1,ganymede:.031,titan:.3,callisto:.13,charon:0,enceladus:0,triton:180,ceres:4.02,pluto:119.51,bennu:177.6,vesta:27.46,
};
// Quaternion tuples independently read from each exact, SHA-matched delivered
// GLB's root/planet node, not taken from the presentation setting under test.
const baked={
 mercury:[-.0002967060136143118,0,0,1],
 venus:[0,0,-.023036351427435875,.9997346997261047],
 jupiter:[-.02731100469827652,0,0,.9996269941329956],
 saturn:[0,0,-.23115363717079163,.9729172587394714],
 uranus:[.6575726270675659,0,0,.7533912062644958],
 neptune:[0,0,-0.2446305751800537,0.9696163535118103],
 europa:[0,0,-.0008726119995117188,1],
 pluto:[0,0,-.8638795614242554,.503698468208313],
};
const bakedAssetPrefix={
 mercury:'01b1d3477320ad71',venus:'f4f3b38e11b9b73e',jupiter:'221f14094936f903',
 saturn:'79098764d4c9cb71',uranus:'e62470aa4fbb9bd4',neptune:'4af2f68c85c12b6f',europa:'fdbd6ec65371cc2d',pluto:'83c1f4ff6656eb63',
};
const asset=id=>PUBLIC_STUDIO_MODELS.find(m=>m.id===id);
const profile=id=>asset(id)?.viewProfile;
const v=xyz=>new Vector3(...xyz);
const poseFor=p=>new Quaternion().setFromEuler(new Euler(...p.modelTilt??[0,0,0]));

test('every shipped solid/stellar astronomy model declares a plane and a physical spin axis; no fabricated planetary axis for illustrative views',()=>{
 assert.deepEqual(Object.keys(ASTRONOMY_SPIN).sort(),Object.keys(table).sort());
 for(const model of PUBLIC_STUDIO_MODELS){
  const p=model.viewProfile;
  if(model.taxonomy?.collection!=='astronomy'||['milky-way','sagittarius-a','active-comet'].includes(model.id)){
   assert.equal(p?.spinAxis,undefined,model.id);
   continue;
  }
  assert.ok(ASTRONOMY_SPIN[model.id]?.source,model.id);
  assert.ok(p.spinAxis.length===3 && Math.abs(v(p.spinAxis).length()-1)<1e-6,model.id);
  assert.equal(ASTRONOMY_SPIN[model.id].degrees,table[model.id]);
 }
 assert.equal(ASTRONOMY_SPIN.moon.reference,'orbit around Earth');
 assert.equal(ASTRONOMY_SPIN.io.reference,'orbit around Jupiter');
 assert.equal(ASTRONOMY_SPIN.europa.reference,'orbit around Jupiter');
 assert.equal(ASTRONOMY_SPIN.ganymede.reference,'orbit around Jupiter');
 assert.equal(ASTRONOMY_SPIN.ganymede.approximate,true);
 assert.equal(ASTRONOMY_SPIN.titan.reference,'orbit around Saturn');
 assert.equal(ASTRONOMY_SPIN.titan.approximate,true);
 assert.equal(ASTRONOMY_SPIN.callisto.reference,'orbit around Jupiter');
 assert.equal(ASTRONOMY_SPIN.callisto.approximate,true);
 assert.equal(ASTRONOMY_SPIN.charon.reference,'orbit around Pluto');
 assert.equal(ASTRONOMY_SPIN.charon.approximate,true);
 assert.equal(ASTRONOMY_SPIN.enceladus.reference,'orbit around Saturn');
 assert.equal(ASTRONOMY_SPIN.enceladus.approximate,true);
 assert.equal(ASTRONOMY_SPIN.triton.reference,'north-facing normal of the local orbit around Neptune');
 assert.equal(ASTRONOMY_SPIN.triton.approximate,true);
 assert.match(ASTRONOMY_SPIN.sun.reference,/ecliptic/);
 assert.equal(ASTRONOMY_SPIN.sun.staticSurface,true);
});

test('measured GLB poles agree with runtime axes; full-axis obliquity and retrograde direction are both correct',()=>{
 const retrograde=['venus','uranus','pluto','bennu','triton'];
 for(const [id,degrees] of Object.entries(table)){
  if(baked[id]) assert.equal(asset(id).sourceSHA256.slice(0,16),bakedAssetPrefix[id],
   `Check the delivered GLB pole transform whenever the published ${id} file changes`);
  const p=profile(id),pose=poseFor(p),dir=p.spinDirection;
  const glbAxis=bodyNorth.clone().applyQuaternion(new Quaternion(...baked[id]??[0,0,0,1]).normalize());
  assert.ok(glbAxis.angleTo(v(p.spinAxis))*180/Math.PI<.00013,id+' local mesh pole');
  const expected=v(p.spinAxis).multiplyScalar(dir).applyQuaternion(pose);
  assert.ok(Math.abs(expected.angleTo(bodyNorth)*180/Math.PI-degrees)<1e-6,id+' world obliquity');
  assert.equal(expected.y<0,retrograde.includes(id),id);
  // Forward positive time must preserve the planet pole, not turn it about
  // world Y and make it precess or double-reverse an inverted north vector.
  const spin=new Quaternion().setFromAxisAngle(v(p.spinAxis),.23*dir);
  assert.ok(glbAxis.clone().applyQuaternion(spin).distanceTo(glbAxis)<.00001,id+' fixed pole');
  const tangent=new Vector3(0,0,1).cross(v(p.spinAxis)).normalize();
  const from=tangent.clone().applyQuaternion(pose);
  const to=tangent.clone().applyQuaternion(spin).applyQuaternion(pose);
  assert.ok(from.cross(to).dot(expected)>0,id+' positive physical spin');
 }
});

test('home retains approved viewing longitude and light incidence for Earth, Mars and Saturn; Uranus retains the custom artistic camera',()=>{
 const original={
  earth:[[1.31511344,1.34970633,5.69638214],earthSunPosition],
  mars:[[-1.23532985,.83503861,5.81177001],[-3.33457125,1.95340893,4.58964358]],
  saturn:[[0,0,1],saturnSunPosition],
 };
 for(const [id,[camera,sun]] of Object.entries(original)){
  const p=profile(id);
  const restore=id==='saturn'?new Quaternion().setFromEuler(new Euler(.63,0,-.14)):poseFor(p).invert();
  assert.ok(v(p.openingDirection).applyQuaternion(restore).distanceTo(v(camera))<1e-8,id+' camera');
  assert.ok(v(p.naturalSunPosition).applyQuaternion(restore).distanceTo(v(sun))<1e-8,id+' Sun');
 }
 assert.equal(profile('saturn').modelTilt,undefined);
 assert.deepEqual(profile('jupiter').openingDirection,[6,.54,0]);
 assert.deepEqual(profile('uranus').openingFrame.up,[.5591928958892822,.3990114629268646,.7267002463340759]);
});

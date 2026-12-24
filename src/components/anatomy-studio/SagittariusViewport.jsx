"use client";

import {useCallback,useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {OrbitControls} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {Spherical,Vector3} from 'three';

// A near-edge-on opening keeps the near-side flow narrow and both lensed arcs visible.
const OPENING_ELEVATION=5*Math.PI/180;
const ROLL=-13*Math.PI/180, HERO_RADIUS=40, MIN_RADIUS=25, MAX_RADIUS=75;
export const SAGITTARIUS_OPENING_POSITION=[
 0, HERO_RADIUS*Math.sin(OPENING_ELEVATION), HERO_RADIUS*Math.cos(OPENING_ELEVATION),
];
const ROLL_COS=Math.cos(ROLL), ROLL_SIN=Math.sin(ROLL);
function toBlender(vector){
 const y=vector.y;
 vector.y=-vector.z;
 vector.z=y;
}

export default function SagittariusViewport({model,command,autoRotate,motionSpeed,heldRotation,reducedMotion,onContextLost,onViewState}){
 const {camera,gl,invalidate,size}=useThree();
 const controls=useRef(null), frame=useRef(0);
 const spherical=useMemo(()=>new Spherical(),[]);
 const x=useMemo(()=>new Vector3(),[]), y=useMemo(()=>new Vector3(),[]), offset=useMemo(()=>new Vector3(),[]);
 const rebuild=useCallback(()=>{
  const orbit=controls.current;
  if(!orbit) return;
  const damping=orbit.enableDamping;
  orbit.enableDamping=false;
  orbit.update(); // Clear any residual orbit motion before recentering.
  orbit.target.set(0,0,0);
  camera.position.fromArray(SAGITTARIUS_OPENING_POSITION);
  orbit.update();
  orbit.enableDamping=damping;
  invalidate();
 },[camera,invalidate]);
 useLayoutEffect(rebuild,[rebuild,model]);
 useEffect(()=>{
  if(gl.capabilities.maxTextureSize<2048) {
   onContextLost();
   return;
  }
  const lost=event=>{event.preventDefault();onContextLost();};
  gl.domElement.addEventListener('webglcontextlost',lost);
  return ()=>gl.domElement.removeEventListener('webglcontextlost',lost);
 },[gl,onContextLost]);
 useEffect(()=>{
  const orbit=controls.current;
  if(!orbit || !command) return;
  if(command.type==='reset'){rebuild();return;}
  spherical.setFromVector3(offset.copy(camera.position));
  if(command.type==='left')spherical.theta-=.15;
  if(command.type==='right')spherical.theta+=.15;
  if(command.type==='up')spherical.phi-=.15;
  if(command.type==='down')spherical.phi+=.15;
  if(command.type==='in')spherical.radius*=.85;
  if(command.type==='out')spherical.radius/=.85;
  spherical.radius=Math.max(MIN_RADIUS,Math.min(MAX_RADIUS,spherical.radius));
  spherical.makeSafe();
  camera.position.setFromSpherical(spherical);
  orbit.update();
  invalidate();
 },[camera,command,invalidate,offset,rebuild,spherical]);
 // Before Drei updates its frame-based OrbitControls at priority -1.
 useFrame((_,delta)=>{
  if(motionSpeed&&controls.current)controls.current.autoRotateSpeed=.41*motionSpeed(camera,controls.current,SAGITTARIUS_OPENING_POSITION,delta)*60*Math.min(.05,delta);
 },-2);
 useFrame((_,delta)=>{
  const orbit=controls.current;
  if(!orbit)return;
  if(heldRotation&&!reducedMotion){
   spherical.setFromVector3(offset.copy(camera.position));
   spherical.theta+=.4*Math.min(.05,delta);
   camera.position.setFromSpherical(spherical);
   orbit.update();
  }
  camera.updateMatrixWorld();
  x.setFromMatrixColumn(camera.matrixWorld,0);
  y.setFromMatrixColumn(camera.matrixWorld,1);
  const u=model.material.uniforms;
  u.cameraX.value.copy(x).multiplyScalar(ROLL_COS).addScaledVector(y,ROLL_SIN);
  u.cameraY.value.copy(y).multiplyScalar(ROLL_COS).addScaledVector(x,-ROLL_SIN);
  u.cameraZ.value.setFromMatrixColumn(camera.matrixWorld,2);
  toBlender(u.cameraX.value);toBlender(u.cameraY.value);toBlender(u.cameraZ.value);
  // At 16:9 and reset, use the exact 394 mm / 36 mm sensor opening on the 400 r_g native camera.
  // At other proportions, retain both minimum half extents rather than clipping the ring.
  const aspect=Math.max(1,size.width)/Math.max(1,size.height);
  const zoom=camera.position.length()/HERO_RADIUS;
  u.halfWidth.value=Math.max(7200/394,4050/394*aspect)*zoom;
  u.halfHeight.value=u.halfWidth.value/aspect;
  onViewState?.({frame:++frame.current,theta:orbit.getAzimuthalAngle(),phi:orbit.getPolarAngle(),
   position:camera.position.toArray(),target:orbit.target.toArray(),distance:camera.position.length(),fov:camera.fov,scale:[1,1,1]});
 });
 return <>
  <primitive object={model} dispose={null}/>
  <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={MIN_RADIUS} maxDistance={MAX_RADIUS}
   minPolarAngle={.03} maxPolarAngle={Math.PI-.03} enableDamping={!reducedMotion} dampingFactor={.12}
   autoRotate={autoRotate&&!heldRotation&&!reducedMotion} autoRotateSpeed={motionSpeed?0:.41}/>
 </>;
}

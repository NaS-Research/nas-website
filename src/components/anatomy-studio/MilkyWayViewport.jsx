"use client";
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {OrbitControls} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {Spherical,Vector2,Vector3} from 'three';

export default function MilkyWayViewport({model,command,autoRotate,motionSpeed,heldRotation,reducedMotion,orbitOptions,onContextLost,onViewState}) {
 const {camera,gl,invalidate,size}=useThree();
 const controls=useRef(null),frame=useRef(0);
 const offset=useMemo(()=>new Vector3(),[]), spherical=useMemo(()=>new Spherical(),[]);
 const direction=useMemo(()=>new Vector3(...orbitOptions.openingDirection).normalize(),[orbitOptions.openingDirection]);
 const aspect=Math.max(size.width,1)/Math.max(size.height,1);
 const fieldScale=2*Math.tan(camera.fov*Math.PI/360);
 const fit=Math.max(38/aspect,24)/fieldScale;
 const close=Math.max(10/aspect,6)/fieldScale;
 const far=Math.max(96/aspect,66)/fieldScale;
 const reset=()=>{
  const orbit=controls.current;
  if(!orbit)return;
  const damp=orbit.enableDamping; orbit.enableDamping=false; orbit.update(); orbit.enableDamping=damp;
  camera.position.copy(direction).multiplyScalar(fit);
  orbit.target.set(0,0,0); orbit.update();
 };
 useLayoutEffect(()=>{
  reset();
  const buffer=gl.getDrawingBufferSize(new Vector2());
  // On narrow viewports more subpixel stars share each pixel; preserve the arm colors instead of blowing out.
  const pointEnergy=Math.max(.26,Math.min(1,(Math.min(buffer.x,1.55*buffer.y)/850)**1.35));
  model.traverse(node=>{
   if(!node.isPoints)return;
   node.material.uniforms.focalPixels.value=buffer.y/fieldScale;
   if(node.material.uniforms.pointEnergy)node.material.uniforms.pointEnergy.value=pointEnergy;
  });
  invalidate();
 },[model,size.width,size.height,fit,gl,invalidate,direction,fieldScale]);
 useEffect(()=>{
  const lost=event=>{event.preventDefault();onContextLost();};
  gl.domElement.addEventListener('webglcontextlost',lost);
  return ()=>gl.domElement.removeEventListener('webglcontextlost',lost);
 },[gl,onContextLost]);
 useEffect(()=>{
  const orbit=controls.current;if(!orbit||!command)return;
  if(command.type==='reset'){reset();invalidate();return;}
  spherical.setFromVector3(offset.copy(camera.position).sub(orbit.target));
  if(command.type==='left')spherical.theta-=.15;
  if(command.type==='right')spherical.theta+=.15;
  if(command.type==='up')spherical.phi=Math.max(.01,spherical.phi-.15);
  if(command.type==='down')spherical.phi=Math.min(Math.PI-.01,spherical.phi+.15);
  if(command.type==='in')spherical.radius*=.85;
  if(command.type==='out')spherical.radius/=.85;
  spherical.radius=Math.min(far,Math.max(close,spherical.radius));
  camera.position.copy(offset.setFromSpherical(spherical).add(orbit.target));
  orbit.update();invalidate();
 },[command]);
 // Before Drei updates its frame-based OrbitControls at priority -1.
 useFrame((_,delta)=>{
  if(motionSpeed&&controls.current)controls.current.autoRotateSpeed=.41*motionSpeed(camera,controls.current,orbitOptions.openingDirection,delta)*60*Math.min(.05,delta);
 },-2);
 useFrame((_,delta)=>{
  const orbit=controls.current;if(!orbit)return;
  if(heldRotation&&!reducedMotion){
   spherical.setFromVector3(offset.copy(camera.position).sub(orbit.target));spherical.theta+=.3*Math.min(.05,delta);
   camera.position.copy(offset.setFromSpherical(spherical).add(orbit.target));orbit.update();
  }
  if(onViewState)onViewState({frame:++frame.current,theta:orbit.getAzimuthalAngle(),phi:orbit.getPolarAngle(),
   position:camera.position.toArray(),target:orbit.target.toArray(),distance:camera.position.distanceTo(orbit.target),fov:camera.fov,scale:[1,1,1]});
 });
 return <>
  <color attach="background" args={['#000000']}/>
  <primitive object={model} dispose={null}/>
  <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={close} maxDistance={far}
    enableDamping={!reducedMotion} dampingFactor={.12} autoRotate={autoRotate&&!heldRotation&&!reducedMotion} autoRotateSpeed={motionSpeed?0:.41}/>
 </>;
}

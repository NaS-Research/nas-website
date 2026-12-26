"use client";
import {Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {ductCellMaterial,ductCellVisible} from '@/lib/anatomy-studio/duct-cell-views.mjs';
import {setOrbitalBand} from '@/lib/anatomy-studio/atomic-views.mjs';
import {atomicOrbit} from '@/lib/anatomy-studio/atomic-orbit.mjs';
import {Canvas, useThree, useFrame} from '@react-three/fiber';
import {Bounds, Html, OrbitControls, useBounds} from '@react-three/drei';
import {guardCroppedSurfaceOrbit} from '@/lib/anatomy-studio/cropped-surface-orbit.mjs';
import {AgXToneMapping, BackSide, Box3, Quaternion, RepeatWrapping, Spherical, TextureLoader, Vector3} from 'three';
import StudioHotspots from './StudioHotspots';
import SagittariusViewport, {SAGITTARIUS_OPENING_POSITION} from './SagittariusViewport';
import MilkyWayViewport from './MilkyWayViewport';
import ActiveCometViewport from './ActiveCometViewport';
import {applySaturnShadow,saturnSunPosition} from '@/lib/anatomy-studio/saturn-light.mjs';
import {applyEarthLighting,earthSunPosition,loadEarthLayers} from '@/lib/anatomy-studio/earth-light.mjs';
import {appearance, indexScene} from '@/lib/anatomy-studio/selection.mjs';
import {frontOrbitWindow,clampFrontOrbit} from '@/lib/anatomy-release-preview/orbit-window.mjs';
import {solarMotionDelta} from '@/lib/anatomy-studio/solar-motion.mjs';

export class ViewportBoundary extends Component {
 state = {failed:false};
 static getDerivedStateFromError() {return {failed:true};}
 componentDidCatch(error) {this.props.onError(error.message || 'Graphics initialization failed.');}
 render() {return this.state.failed ? <p role="alert">Graphics initialization failed.</p> : this.props.children;}
}
function Heart({model, ductView, structures, selection, onSelect, preserveMaterials, lighting=false, sunlightBlend, highDetail=false, earthLayers, naturalSunPosition, hiddenLayerNames}) {
 const {gl, invalidate} = useThree();
 const index = useMemo(() => indexScene(model, structures), [model, structures]);
 const pointer = useRef(null);
 useLayoutEffect(()=>{
  if(!ductView)return;
  // Both scenarios use the same coordinates as the single-cell cutaway.
  // Cilium stays off, matching the reviewed teaching views.
  const neighbors=model.getObjectByName('Neighbours'), transport=model.getObjectByName('Transport');
  neighbors.visible=ductView!=='cell'&&ductView!=='transport';
  transport.visible=ductView==='transport';
  invalidate();
  return ()=>{neighbors.visible=false;transport.visible=false;};
 },[model,ductView,invalidate]);
 const hiddenLayerMeshes = useMemo(() => {
  const meshes=new Set();
  for(const name of hiddenLayerNames??[])model.getObjectByName(name)?.traverse(node=>{if(node.isMesh||node.isPoints)meshes.add(node);});
  return meshes;
 }, [model,hiddenLayerNames]);
 useLayoutEffect(() => {
  const layers=(hiddenLayerNames??[]).map(name=>model.getObjectByName(name)).filter(Boolean);
  if(!layers.length)return;
  for(const layer of layers)layer.visible=false;
  invalidate();
  return ()=>{for(const layer of layers)layer.visible=true;invalidate();};
 }, [model,hiddenLayerNames,invalidate]);
 useEffect(() => {
  const saved = [];
  const earth=lighting==='earth-sunlight'?loadEarthLayers(earthLayers,invalidate):null;
  model.traverse(node => {
   if (!node.isMesh || node.userData?.orbitalDensity===true) return;
   const originals = node.material; saved.push([node, originals, node.visible]);
   node.material = ductView ? ductCellMaterial(node,ductView) : Array.isArray(originals) ? originals.map(item => item.clone()) : originals.clone();
   if (lighting === "saturn-sunlight") for (const material of [node.material].flat()) applySaturnShadow(material,node,sunlightBlend,naturalSunPosition);
   if (earth) for (const material of [node.material].flat()) applyEarthLighting(material,node,earth,sunlightBlend,naturalSunPosition);
   // Keep the approved GLB and transparent membrane intact; only lift its lit pigment.
   if (lighting === "neutral-insect") for (const material of [node.material].flat()) {
    if (material.name === "Wing membrane | clear chitin, dark capillaries") material.color?.multiplyScalar(2.9);
    if (material.name === "Brown wing veins | chitin") material.color?.multiplyScalar(4.05);
   }
   if (highDetail) for (const material of [node.material].flat()) {
    for (const texture of [material.map, material.normalMap]) {
     if (!texture) continue;
     texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
     texture.needsUpdate = true;
    }
   }
   if (!preserveMaterials) for (const material of [node.material].flat()) {
    material.roughness = Math.max(.42, Math.min(.62, material.roughness ?? .5)); material.metalness = 0;
    if (material.normalMap) material.normalScale.multiplyScalar(.62);
   }
  });
  return () => {earth?.dispose();for (const [node, materials, visible] of saved) {
   [node.material].flat().forEach(material => material.dispose()); node.material = materials; node.visible = visible;
  }};
 }, [model,ductView,preserveMaterials,highDetail,lighting,sunlightBlend,earthLayers,naturalSunPosition,gl,invalidate]);
 useEffect(() => {
  model.traverse(node => {
   if(node.isPoints&&model.userData.studioMolecularViews){
    const state=appearance(model.name,selection);
    node.visible=state.visible&&!hiddenLayerMeshes.has(node);
    node.material.opacity=.32*state.opacity;
    return;
   }
   if (!node.isMesh) return;
   const state = appearance(index.resolve(node), selection);
   node.visible = state.visible&&!hiddenLayerMeshes.has(node)&&(!ductView||ductCellVisible(node,ductView));
   if(ductView)return; // A selection tint would misrepresent the stain colors.
   if((node.name==='density1s'||node.userData?.orbitalDensity===true)&&node.material?.isShaderMaterial)return;
   // Keep the cutaway's authored materials intact. Remove its temporary selection tint on deselect.
   if (structures.length>1 && preserveMaterials && state.opacity===1) {
    for(const material of [node.material].flat()) {
     if(!material.emissive) continue;
     if(state.selected && !material.userData.structureHighlight) {
      material.userData.structureHighlight={color:material.emissive.clone(),intensity:material.emissiveIntensity};
      material.emissive.set('#6f4c20');material.emissiveIntensity=.25;
     } else if(!state.selected && material.userData.structureHighlight) {
      const {color,intensity}=material.userData.structureHighlight;
      material.emissive.copy(color);material.emissiveIntensity=intensity;
      delete material.userData.structureHighlight;
     }
    }
    return;
   }
   if (!preserveMaterials || state.opacity!==1 || state.selected) for (const material of [node.material].flat()) {
    material.transparent = state.opacity < 1; material.opacity = state.opacity;
    material.depthWrite = state.opacity >= 1;
    material.emissive?.set(state.selected ? '#6f4c20' : '#000000');
    material.emissiveIntensity = state.selected ? .25 : 0; material.needsUpdate = true;
   }
  }); invalidate();
 }, [model, index, selection, invalidate, preserveMaterials, hiddenLayerMeshes, structures, ductView]);
 return <primitive object={model} onPointerDown={event => {pointer.current={x:event.clientX,y:event.clientY};}} onPointerUp={event => {
  const start = pointer.current; pointer.current = null;
  if (!start || Math.hypot(event.clientX-start.x,event.clientY-start.y)>6) return;
  if(ductView||hiddenLayerMeshes.has(event.object))return;
  const id = index.resolve(event.object); if (id) {event.stopPropagation();onSelect(id);}
 }} onPointerCancel={() => {pointer.current=null;}} />;
}
function ModelLights({lighting, fillLevel=60, lightingMode, sunlightBlend, reducedMotion, naturalSunPosition}) {
 const {invalidate}=useThree();
 const studio=useRef(null),sunlight=useRef(null),transition=useRef(null);
 const fill=Math.min(fillLevel/60,1), brightness=1+Math.max(fillLevel-60,0)/80;
 const mix=(focused,defaultValue)=>(focused+(defaultValue-focused)*fill)*brightness;
 const jupiter=lighting==='jupiter-sunlight';
 const earth=lighting==='earth-sunlight';
 const planet=jupiter||earth||lighting==='saturn-sunlight'||lighting==='planet-sunlight';
 const balanced=planet||lighting==='balanced', insect=lighting==='neutral-insect';
 const deboss=lighting==='tablet-deboss';
 const studioPower=deboss?[mix(.23,1.15),mix(1.8,2.4),mix(1.8,2.4),mix(.3,1.2)]:insect?[mix(.22,2.7),mix(2.25,3.3),mix(.12,1.45),mix(.12,.72)]
  :balanced?[mix(.2,2.8),mix(2.25,3.6),mix(.12,3.3)]
  :[mix(.22,.65),mix(2.25,1.6),mix(.12,.5)];
 const sunPower=[(earth?.012:jupiter?.008:planet?.022:.065)*brightness,((planet?2.75:2.25)+fill*.55)*brightness];
 useEffect(()=>{
  const target=lightingMode==='sunlight'?1:0;
  if(reducedMotion||sunlightBlend.current===target){
   sunlightBlend.current=target;transition.current=null;
  } else transition.current={start:sunlightBlend.current,target,time:0};
  invalidate();
 },[lightingMode,reducedMotion,sunlightBlend,invalidate]);
 useFrame((_,dt)=>{
  const t=transition.current;
  if(t){
   t.time+=Math.min(dt,.05);
   const x=Math.min(1,t.time/.85);
   sunlightBlend.current=t.start+(t.target-t.start)*x*x*(3-2*x);
   if(x<1) invalidate();else transition.current=null;
  }
  const p=sunlightBlend.current;
  studio.current?.children.forEach((light,i)=>{light.intensity=studioPower[i]*(1-p);});
  sunlight.current?.children.forEach((light,i)=>{light.intensity=sunPower[i]*p;});
 },-1);
 return <>
  <group ref={studio}>{deboss?<>
   <hemisphereLight color="#cddcf8" groundColor="#69625c" intensity={0}/>
   <directionalLight color="#fff8ea" position={[-1,1.2,.8]} intensity={0}/>
   <directionalLight color="#fff8ea" position={[1,-1.2,.8]} intensity={0}/>
   <directionalLight color="#e0ecf8" position={[.4,.2,-1]} intensity={0}/>
  </>:insect?<>
   <hemisphereLight color="#ffffff" groundColor="#e0dcd7" intensity={0}/>
   <directionalLight position={[2,3,4]} intensity={0}/>
   <directionalLight position={[-3,1,2]} intensity={0}/>
   <directionalLight position={[-1,2,-4]} intensity={0}/>
  </>:balanced?<>
   <hemisphereLight color="#fff7ef" groundColor="#d2c7c2" intensity={0}/>
   <directionalLight position={[1,2,4]} intensity={0}/>
   <directionalLight position={[-1,2,-4]} intensity={0}/>
  </>:<>
   <ambientLight intensity={0}/>
   <directionalLight position={[2,3,4]} intensity={0}/>
   <directionalLight position={[-3,1,-2]} intensity={0}/>
  </>}</group>
  <group ref={sunlight}>
   <ambientLight intensity={0}/>
   <directionalLight position={naturalSunPosition??(earth?earthSunPosition:jupiter?[5.0882888,0,-3.1795156]:planet?saturnSunPosition:[-6,3,3])} intensity={0}/>
  </group>
 </>;
}

// Unit-sphere directions: the view rotation moves the sky, but camera translation
// and model rotation do not. This never participates in geometry bounds or lighting.
function AstronomySky() {
 const {invalidate}=useThree();
 const [dustMap,setDustMap]=useState(null);
 const dustUniforms=useMemo(()=>({dustMap:{value:dustMap},hasDustMap:{value:!!dustMap}}),[dustMap]);
 useEffect(()=>{
  let live=true;
  const texture=new TextureLoader().load('/studio/anatomy/astronomy-dust-v01.jpg',map=>{
   if(!live) return;
   map.wrapS=RepeatWrapping;
   setDustMap(map);
  },undefined,()=>{ /* Keep the procedural backup when the art is unavailable. */ });
  return ()=>{live=false;texture.dispose();};
 },[]);
 useEffect(()=>{invalidate();},[dustMap,invalidate]);
 const stars=useMemo(()=>{
  let seed=97153;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const positions=new Float32Array(1440*3), luminosity=new Float32Array(1440);
  for(let i=0;i<luminosity.length;i++){
   const y=random()*2-1, angle=random()*2*Math.PI, r=Math.sqrt(1-y*y);
   positions.set([r*Math.cos(angle),y,r*Math.sin(angle)],i*3);
   luminosity[i]=.092+.35*Math.pow(random(),3.7);
  }
  return {positions,luminosity};
 },[]);
 const vertexShader=`
  attribute float luminosity;
  varying float strength;
  void main(){
   strength=luminosity;
   vec3 direction=mat3(viewMatrix)*position;
   gl_Position=projectionMatrix*vec4(direction,1.0);
   gl_Position.z=.9999*gl_Position.w;
   gl_PointSize=1.25+strength*3.0;
  }`;
 const fragmentShader=`
  varying float strength;
  void main(){
   float falloff=1.0-smoothstep(.12,.50,length(gl_PointCoord-.5));
   gl_FragColor=vec4(vec3(.78,.82,.9)*strength*falloff,1.0);
  }`;
 const dustVertex=`
  varying vec3 skyDirection;
  void main(){
   skyDirection=position;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
   gl_Position.z=.9999*gl_Position.w;
  }`;
 const dustFragment=`
  varying vec3 skyDirection;
  uniform sampler2D dustMap;
  uniform bool hasDustMap;
  float hash(vec3 p){
   p=fract(p*.3183099+vec3(.13,.27,.39))*17.;
   return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
  }
  float noise(vec3 p){
   vec3 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   vec4 a=vec4(hash(i),hash(i+vec3(1,0,0)),hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)));
   vec4 b=vec4(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)));
   vec4 v=mix(a,b,f.z);
   return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
  }
  void main(){
   vec3 d=normalize(skyDirection);
   if(hasDustMap){
    vec2 uv=vec2(fract(.824 + atan(d.z,d.x)/6.28318530718),.5 + asin(clamp(d.y,-1.,1.))/3.14159265359);
    // Keep a subtle sky tone on the unlit side of the artist's texture.
    vec3 faintSky=vec3(.012,.016,.024)*(.62+.38*smoothstep(-.45,.7,d.y));
    gl_FragColor=vec4(max(texture2D(dustMap,uv).rgb*.96,faintSky),1.);
    return;
   }
   float coarse=noise(d*3.45+vec3(9.2,.7,4.));
   float wisps=noise(d*8.4+vec3(2.,7.,8.));
   vec3 axis=normalize(vec3(.52,.83,.15));
   // Broken knots on a narrow bent lane leave most of the sky empty.
   float lane=1.-smoothstep(.05,.32,abs(dot(d,axis)+(coarse-.48)*.54));
   float pockets=noise(d*4.6+vec3(5.,1.,9.));
   float knots=smoothstep(.46,.75,pockets*.71+wisps*.29);
   float cloud=lane*knots*smoothstep(.40,.78,coarse*.72+wisps*.28);
   float tint=noise(d*2.9+vec3(8.,4.,2.));
   vec3 color=mix(vec3(.061,.075,.091),vec3(.096,.059,.042),.58*smoothstep(.55,.78,tint));
   color=mix(color,vec3(.077,.061,.100),.45*(1.-smoothstep(.20,.38,tint)));
   gl_FragColor=vec4(color*cloud,1.);
  }`;
 return <><mesh frustumCulled={false} renderOrder={-101} raycast={()=>null}>
  <sphereGeometry args={[1,24,16]}/>
  <shaderMaterial vertexShader={dustVertex} fragmentShader={dustFragment} uniforms={dustUniforms} side={BackSide} depthTest={false} depthWrite={false} toneMapped={false}/>
 </mesh><points frustumCulled={false} renderOrder={-100} raycast={()=>null}>
  <bufferGeometry>
   <bufferAttribute attach="attributes-position" args={[stars.positions,3]}/>
   <bufferAttribute attach="attributes-luminosity" args={[stars.luminosity,1]}/>
  </bufferGeometry>
  <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} depthTest={false} depthWrite={false} toneMapped={false}/>
 </points></>;
}

function easeGuidedView(progress) {
 return progress * progress * (3 - 2 * progress);
}

function GuidedLandmark({callout}) {
 return <Html position={callout.position} pointerEvents="none" zIndexRange={[12, 10]}>
  <div className="inline-studio-landmark" data-align={callout.align} aria-hidden="true">
   <span className="inline-studio-landmark-dot"/>
   <span className="inline-studio-landmark-label">{callout.label}</span>
  </div>
 </Html>;
}

function Scene({model, ductView, atomicView, orbitalBand, structures, selection, reducedMotion, command, onSelect, onContextLost, autoRotate, motionSpeed, heldRotation, regions, selectedRegion, onSelectRegion, onClearRegion, onLearnRegion, showRegions, preserveMaterials, orbitOptions={}, interactionMode='standard', lighting, lightingMode, fillLevel, onViewState, astronomy, guidedView, hiddenLayerNames}) {
 const controls = useRef(); const bounds = useBounds(); const {camera, gl, invalidate,size} = useThree();
 const guidedModel=useRef(null);
 useLayoutEffect(()=>{
  if(orbitalBand&&setOrbitalBand(model,orbitalBand))invalidate();
 },[model,orbitalBand,invalidate]);
 const atom=useMemo(()=>atomicView?atomicOrbit(model,atomicView):null,[model,atomicView]);
 useFrame((_,delta)=>{
  if(atom&&autoRotate&&motionSpeed&&!reducedMotion&&!heldRotation&&!document.hidden&&controls.current)
   atom.advance(camera,controls.current,motionSpeed,delta);
 },-.5);
 const astronomyFitSize=astronomy?model.userData.astronomyFitSize:null;

 useLayoutEffect(() => {
  if (!guidedView || !size.width || !size.height) return;
  const target = new Vector3(...guidedView.target);
  const position = new Vector3(...guidedView.direction).normalize();
  const portraitFit = Math.max(1, .85 * size.height / size.width);
  position.multiplyScalar(guidedView.distance * portraitFit).add(target);
  bounds.refresh(model).clip();

  if (guidedModel.current !== model || reducedMotion) {
   camera.position.copy(position);
   camera.lookAt(target);
   camera.updateMatrixWorld();
  } else {
   bounds.moveTo(position).lookAt({target, up: [0, 1, 0]});
  }
  guidedModel.current = model;
  invalidate();
 }, [bounds, camera, guidedView, invalidate, model, reducedMotion, size.height, size.width]);

 const frontWindow=useMemo(()=>frontOrbitWindow(orbitOptions),[orbitOptions]);
 const resetFront=()=>{camera.aspect=size.width/Math.max(1,size.height);camera.updateProjectionMatrix();bounds.refresh(model).clip();const fit=bounds.getSize(),direction=new Vector3(...orbitOptions.frontDirection).normalize();bounds.moveTo(fit.center.clone().addScaledVector(direction,fit.distance)).lookAt({target:fit.center});invalidate();};
 // A framed cutaway already restores its authored camera in resetOpening.
 // A second Bounds fit would animate it away from that pose on load or resize.
 useEffect(()=>{
  if(orbitOptions.openingFrame)return;
  if(frontWindow)resetFront();
 },[model,frontWindow,orbitOptions.openingFrame,bounds,size.width,size.height]);
 // Optional artist framing: preserve the model's opening roll and keep a readable
 // globe at narrow widths without fitting to the faintest outer dust.
 const resetOpening=useCallback(()=>{
  const frame=orbitOptions.openingFrame;
  const orbit=controls.current;
  if((!frame&&!astronomyFitSize)||!orbit||!size.width||!size.height)return;
  const aspect=size.width/size.height;
  camera.aspect=aspect;
  camera.updateProjectionMatrix();
  const distance=frame
   ? Math.max(frame.width/aspect,frame.height)/(2*Math.tan(camera.fov*Math.PI/360))
   : bounds.refresh(new Box3().setFromCenterAndSize(new Vector3(),new Vector3(...astronomyFitSize))).clip().getSize().distance;
  const damp=orbit.enableDamping;orbit.enableDamping=false;orbit.update();
  orbit.target.set(0,0,0);
  if(atom) {
   atom.reset();
   camera.up.copy(atom.up);
   camera.position.copy(atom.front).multiplyScalar(distance);
  } else camera.position.set(...orbitOptions.openingDirection).normalize().multiplyScalar(distance);
  if(orbitOptions.cropCameraMinimumY!==undefined) {
   // Reset the controls’ pan state as well as the camera at this known safe pose.
   orbit.maxPolarAngle=Math.PI;
   orbit.saveState();orbit.reset();
  } else orbit.update();
  orbit.enableDamping=damp;
  invalidate();
 },[atom,astronomyFitSize,bounds,camera,invalidate,orbitOptions,size.width,size.height]);
 // File-backed views share the same coordinate frame and camera.
 const openingIdentity=orbitOptions.molecularFiles??model;
 useLayoutEffect(()=>{resetOpening();},[openingIdentity,resetOpening]);
 const subject = useRef(null);
 const sunlightBlend=useRef(lightingMode==='sunlight'?1:0);
 const spinTarget=useMemo(()=>orbitOptions.spinTarget?model.getObjectByName(orbitOptions.spinTarget):null,[model,orbitOptions.spinTarget]);
 const targetHome=useMemo(()=>spinTarget?.quaternion.clone(),[spinTarget]);
 const targetAxis=useMemo(()=>orbitOptions.targetSpinAxis?new Vector3(...orbitOptions.targetSpinAxis).normalize():null,[orbitOptions.targetSpinAxis]);
 const spinAxis=useMemo(()=>orbitOptions.spinAxis ? new Vector3(...orbitOptions.spinAxis).normalize() : null,[orbitOptions.spinAxis]);
 const solarOffset=useMemo(()=>new Vector3(),[]),solarUp=useMemo(()=>new Vector3(),[]);
 const solarHours=orbitOptions.solarMotion?.hours;
 const solarRotating=!!solarHours&&astronomy&&autoRotate&&!reducedMotion&&!heldRotation&&!guidedView;
 useEffect(()=>{
  const orbit=controls.current;
  if(solarRotating&&orbit) orbit.dispatchEvent({type:'start'}); // Cancel any pending Bounds opening fit.
 },[solarRotating]);
 useFrame((_,delta)=>{
  if(!astronomy||!autoRotate||reducedMotion||heldRotation||!subject.current)return;
  const direction=orbitOptions.spinDirection??1;
  const gain=motionSpeed?.(camera,controls.current,orbitOptions.openingDirection,delta)??1;
  if(!gain){controls.current?.update();return;}
  const step=solarRotating?solarMotionDelta(solarHours,direction,delta,gain):null;
  const bodyRadians=step?.bodyRadians??.0628*Math.min(delta,.05)*direction;
  // Neptune's dedicated cloud pivot leaves the illustrative ring arcs fixed.
  if(spinTarget&&targetAxis) spinTarget.rotateOnAxis(targetAxis,bodyRadians);
  else if(spinAxis) subject.current.rotateOnAxis(spinAxis,bodyRadians);
  const orbit=controls.current;
  if(!step||!orbit)return;
  // Move the observer, never the background or the Sun. AstronomySky uses
  // view orientation without camera translation, so the fixed sky moves on screen.
  solarOffset.copy(camera.position).sub(orbit.target).applyAxisAngle(solarUp.copy(camera.up).normalize(),step.cameraRadians);
  camera.position.copy(solarOffset).add(orbit.target);
  orbit.update();
 },-.5);

 const worldSpin=useMemo(()=>new Vector3(),[]);
 const rotating = heldRotation && !reducedMotion;
 const heldOffset = useMemo(() => new Vector3(), []);
 const heldOrbit = useMemo(() => new Spherical(), []);

 useEffect(() => {
  const orbit = controls.current;
  if (!rotating || !orbit) return;
  orbit.dispatchEvent({type:'start'});
  return () => orbit.dispatchEvent({type:'end'});
 }, [rotating]);

 useFrame((_, delta) => {
  const orbit = controls.current;
  if (!rotating || !orbit) return;
  heldOrbit.setFromVector3(heldOffset.copy(camera.position).sub(orbit.target));
  // About 17 degrees per second. Cap the delta after a suspended frame.
  heldOrbit.theta += .3 * Math.min(delta, .05);
  const limited = clampFrontOrbit(heldOrbit, frontWindow);
  heldOrbit.theta = limited.theta;
  heldOrbit.phi = limited.phi;
  camera.position.copy(heldOffset.setFromSpherical(heldOrbit).add(orbit.target));
  orbit.update();
 }, -.5);

 const viewScale=useMemo(()=>new Vector3(),[]),viewFrame=useRef(0);
 useFrame(()=>{
  // After OrbitControls and before rendering: also covers damped gestures,
  // keyboard input, pinch/dolly, panning and held/automatic rotation.
  const guardedOrbit=controls.current;
  if(guardedOrbit&&orbitOptions.cropCameraMinimumY!==undefined) {
   const correction=guardCroppedSurfaceOrbit(camera.position,guardedOrbit.target,orbitOptions.cropCameraMinimumY,guardedOrbit.getAzimuthalAngle());
   if(correction) {
    guardedOrbit.maxPolarAngle=correction.maxPolarAngle;
    if(correction.y!==undefined) {
     guardedOrbit.target.y=correction.targetY;
     camera.position.set(correction.x,correction.y,correction.z);
     camera.lookAt(guardedOrbit.target);
     camera.updateMatrixWorld();
    }
   }
  }
  if(frontWindow&&controls.current){const orbit=controls.current,offset=camera.position.clone().sub(orbit.target),actual=new Spherical().setFromVector3(offset),limited=clampFrontOrbit(actual,frontWindow);if(Math.abs(actual.theta-limited.theta)>1e-8||Math.abs(actual.phi-limited.phi)>1e-8){actual.theta=limited.theta;actual.phi=limited.phi;camera.position.copy(new Vector3().setFromSpherical(actual).add(orbit.target));orbit.update();invalidate();}}if(onViewState&&controls.current){const object=model.children[0]||model;const pivot=spinTarget??subject.current;const axis=spinTarget&&targetAxis?targetAxis:spinAxis;onViewState({frame:++viewFrame.current,theta:controls.current.getAzimuthalAngle(),phi:controls.current.getPolarAngle(),orbitWindow:frontWindow,position:camera.position.toArray(),distance:camera.position.distanceTo(controls.current.target),fov:camera.fov,scale:object.getWorldScale(viewScale).toArray(),target:controls.current.target.toArray(),...(axis&&pivot?{spinPole:worldSpin.copy(axis).transformDirection(pivot.matrixWorld).multiplyScalar(orbitOptions.spinDirection??1).toArray(),bodyRotation:pivot.quaternion.toArray()}:{} )});}});
 useEffect(() => {
  const canvas=gl.domElement;
  const lost=event => {event.preventDefault();onContextLost();};
  canvas.addEventListener('webglcontextlost',lost);
  return () => canvas.removeEventListener('webglcontextlost',lost);
 }, [gl, onContextLost]);
 const lastCommand=useRef(null);
 useEffect(() => {
  const orbit = controls.current; if (!orbit || !command) return;
  if(atom&&lastCommand.current===command)return;
  lastCommand.current=command;
  if(interactionMode==='rotation-only'&&!['left','right','up','down','reset'].includes(command.type))return;
  if (command.type==='reset') {
   if(spinTarget&&targetHome){spinTarget.quaternion.copy(targetHome);spinTarget.updateMatrixWorld(true);}
   if(subject.current){if(spinAxis)subject.current.quaternion.identity();else subject.current.rotation.y=0;subject.current.updateMatrixWorld(true);}
   if(orbitOptions.openingFrame||astronomyFitSize) resetOpening();
   else if(frontWindow) resetFront();
   else {
    // Cancel residual OrbitControls damping before restoring the opening pose.
    const damping=orbit.enableDamping; orbit.enableDamping=false; orbit.update(); orbit.enableDamping=damping;
    bounds.refresh().clip();const {center,distance}=bounds.getSize();
    const direction=new Vector3(...(orbitOptions.openingDirection||[0,0,1])).normalize();
    bounds.moveTo(center.clone().addScaledVector(direction,distance)).lookAt({target:center,up:[0,1,0]});
   }
   invalidate();return;
  }
  // Match a real pointer interaction so Bounds cancels any pending initial fit.
  orbit.dispatchEvent({type:'start'});
  const offset = camera.position.clone().sub(orbit.target);
  const align=atom?new Quaternion().setFromUnitVectors(camera.up,new Vector3(0,1,0)):null;
  if(align)offset.applyQuaternion(align);
  const spherical=new Spherical().setFromVector3(offset);
  if (command.type==='left') spherical.theta-=.15;
  if (command.type==='right') spherical.theta+=.15;
  if (command.type==='up') spherical.phi=Math.max(.08,spherical.phi-.15);
  if (command.type==='down') spherical.phi=Math.min(Math.PI-.08,spherical.phi+.15);
  if (command.type==='in') spherical.radius*=.85;
  if (command.type==='out') spherical.radius/=.85;
  const limited=clampFrontOrbit(spherical,frontWindow);spherical.theta=limited.theta;spherical.phi=limited.phi;
  offset.setFromSpherical(spherical);
  if(align)offset.applyQuaternion(align.invert());
  camera.position.copy(offset.add(orbit.target));
  if (orbitOptions.enablePan!==false&&command.type.startsWith('pan-')) {
   const right=new Vector3().setFromMatrixColumn(camera.matrix,0).multiplyScalar(spherical.radius*.06*(command.type==='pan-left'?-1:1));
   camera.position.add(right);orbit.target.add(right);
  }
  orbit.update();orbit.dispatchEvent({type:'end'});invalidate();
 }, [atom,command,camera,bounds,invalidate,interactionMode,frontWindow,orbitOptions.enablePan,resetOpening]);
 return <><ModelLights lighting={lighting} naturalSunPosition={orbitOptions.naturalSunPosition} lightingMode={lightingMode} sunlightBlend={sunlightBlend} fillLevel={fillLevel} reducedMotion={reducedMotion}/><group rotation={orbitOptions.modelTilt}><group ref={subject}><Heart ductView={ductView} hiddenLayerNames={hiddenLayerNames} lighting={lighting} earthLayers={orbitOptions.earthLayers} naturalSunPosition={orbitOptions.naturalSunPosition} sunlightBlend={sunlightBlend} preserveMaterials={preserveMaterials} highDetail={orbitOptions.highDetail} model={model} structures={structures} selection={selection} onSelect={onSelect}/><StudioHotspots model={model} regions={regions} selectedRegion={selectedRegion} onSelectRegion={onSelectRegion} onClearRegion={onClearRegion} onLearnRegion={onLearnRegion} hidden={!showRegions || selection.hidden.length>0}/></group></group>{guidedView?.callout && <GuidedLandmark key={guidedView.callout.label} callout={guidedView.callout}/>}{!guidedView && <OrbitControls ref={controls} makeDefault enableZoom={interactionMode!=='rotation-only'&&orbitOptions.enableZoom!==false} enableRotate autoRotate={Boolean(!astronomy && !atom && autoRotate && !rotating && !reducedMotion)} autoRotateSpeed={.6} enableDamping={!reducedMotion} dampingFactor={.12} minDistance={orbitOptions.minDistance??0} maxDistance={orbitOptions.maxDistance??Infinity} minAzimuthAngle={frontWindow?.minTheta??-Infinity} maxAzimuthAngle={frontWindow?.maxTheta??Infinity} minPolarAngle={frontWindow?.minPhi??0} maxPolarAngle={frontWindow?.maxPhi??Math.PI} enablePan={interactionMode!=='rotation-only'&&orbitOptions.enablePan!==false}/>}</>;
}
// Canvas fallback is mounted as DOM children even when WebGL works. It must stay side-effect free.
export function GraphicsFallback(){return <p role="alert">3D graphics are unavailable in this browser.</p>;}
function StudioBounds(props) {
 const width=useThree(state=>state.size.width);
 const front=frontOrbitWindow(props.orbitOptions);
 const customOpening=props.orbitOptions?.openingFrame||props.astronomy&&props.model.userData.astronomyFitSize;
 const margin=width>=700 ? props.orbitOptions?.desktopFitMargin??1.15 : 1.15;
 return <Bounds fit={!customOpening&&!front&&!props.guidedView} clip={!customOpening&&!props.guidedView} observe={!props.orbitOptions?.molecularViews&&!customOpening&&!front&&!props.guidedView} margin={margin} maxDuration={props.reducedMotion ? 0 : props.guidedView ? 1.35 : .35} interpolateFunc={props.guidedView ? easeGuidedView : undefined}><Scene {...props}/></Bounds>;
}
export default function StudioViewport(props) {
 if(props.orbitOptions?.activeComet)return <ActiveCometViewport {...props}/>;
 if(props.orbitOptions?.blackHoleLensing) return <ViewportBoundary onError={props.onError}><Canvas
  aria-label="Interactive Sagittarius A* light-bending simulation" frameloop={(props.autoRotate||props.heldRotation)&&!props.reducedMotion?'always':'demand'}
  dpr={[1,1.25]} gl={{toneMapping:AgXToneMapping}} camera={{position:SAGITTARIUS_OPENING_POSITION,fov:38,near:.03,far:120}}
  fallback={props.fallbackPoster?<figure style={{margin:0,width:'100%',height:'100%',display:'grid',placeContent:'center',textAlign:'center'}}>
   <img src={props.fallbackPoster} alt="Still from the Sagittarius A* simulation" style={{width:'100%',maxHeight:'80%',objectFit:'contain'}}/>
   <figcaption role="status">Still preview. Interactive graphics are unavailable.</figcaption>
  </figure>:<GraphicsFallback/>}><SagittariusViewport {...props}/></Canvas></ViewportBoundary>;
 const sky=props.astronomy?<AstronomySky/>:null;
 if(props.orbitOptions?.volumetricGalaxy) return <ViewportBoundary onError={props.onError}><Canvas
  aria-label="Interactive Milky Way galaxy" frameloop={(props.autoRotate||props.heldRotation)&&!props.reducedMotion?'always':'demand'}
  dpr={[1,1.25]} camera={{position:[0,26,45],fov:38,near:.03,far:650}}
  fallback={props.fallbackPoster?<img src={props.fallbackPoster} alt={props.fallbackAlt||"Milky Way galaxy reconstruction"} style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<GraphicsFallback/>}>{sky}<MilkyWayViewport {...props}/></Canvas></ViewportBoundary>;
 const highDetail = props.orbitOptions?.highDetail;
 const openingFrame=props.orbitOptions?.openingFrame;
 return <ViewportBoundary onError={props.onError}><Canvas aria-label={props.label||"Interactive organ model"} frameloop={(props.autoRotate || props.heldRotation) && !props.reducedMotion ? "always" : "demand"} gl={highDetail ? {toneMapping: AgXToneMapping} : undefined} dpr={[1, openingFrame ? 1.5 : highDetail ? 2.5 : 1.5]} camera={{position:props.orbitOptions?.openingDirection||[0,0,2],near:.001,far:100,...(openingFrame?{fov:openingFrame.fov,up:openingFrame.up}:{})}} fallback={props.fallbackPoster&&props.fallbackAlt?<img src={props.fallbackPoster} alt={props.fallbackAlt} style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<GraphicsFallback/>}>{sky}<StudioBounds {...props}/></Canvas></ViewportBoundary>;
}

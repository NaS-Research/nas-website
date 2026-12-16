"use client";
import {Component, useEffect, useMemo, useRef} from 'react';
import {Canvas, useThree, useFrame} from '@react-three/fiber';
import {Bounds, OrbitControls, useBounds} from '@react-three/drei';
import {AgXToneMapping, Spherical, Vector3} from 'three';
import StudioHotspots from './StudioHotspots';
import {appearance, indexScene} from '@/lib/anatomy-studio/selection.mjs';
import {frontOrbitWindow,clampFrontOrbit} from '@/lib/anatomy-release-preview/orbit-window.mjs';

export class ViewportBoundary extends Component {
 state = {failed:false};
 static getDerivedStateFromError() {return {failed:true};}
 componentDidCatch(error) {this.props.onError(error.message || 'Graphics initialization failed.');}
 render() {return this.state.failed ? <p role="alert">Graphics initialization failed.</p> : this.props.children;}
}
function Heart({model, structures, selection, onSelect, preserveMaterials, lighting=false, highDetail=false}) {
 const {gl, invalidate} = useThree();
 const index = useMemo(() => indexScene(model, structures), [model, structures]);
 const pointer = useRef(null);
 useEffect(() => {
  const saved = [];
  model.traverse(node => {
   if (!node.isMesh) return;
   const originals = node.material; saved.push([node, originals, node.visible]);
   node.material = Array.isArray(originals) ? originals.map(item => item.clone()) : originals.clone();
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
  return () => {for (const [node, materials, visible] of saved) {
   [node.material].flat().forEach(material => material.dispose()); node.material = materials; node.visible = visible;
  }};
 }, [model,preserveMaterials,highDetail,lighting,gl]);
 useEffect(() => {
  model.traverse(node => {
   if (!node.isMesh) return;
   const state = appearance(index.resolve(node), selection); node.visible = state.visible;
   if (!preserveMaterials || state.opacity!==1 || state.selected) for (const material of [node.material].flat()) {
    material.transparent = state.opacity < 1; material.opacity = state.opacity;
    material.depthWrite = state.opacity >= 1;
    material.emissive?.set(state.selected ? '#6f4c20' : '#000000');
    material.emissiveIntensity = state.selected ? .25 : 0; material.needsUpdate = true;
   }
  }); invalidate();
 }, [model, index, selection, invalidate, preserveMaterials]);
 return <primitive object={model} onPointerDown={event => {pointer.current={x:event.clientX,y:event.clientY};}} onPointerUp={event => {
  const start = pointer.current; pointer.current = null;
  if (!start || Math.hypot(event.clientX-start.x,event.clientY-start.y)>6) return;
  const id = index.resolve(event.object); if (id) {event.stopPropagation();onSelect(id);}
 }} onPointerCancel={() => {pointer.current=null;}} />;
}
function ModelLights({lighting, fillLevel = 60}) {
 // The midpoint of the upper range is the default Studio rig.
 const fill = Math.min(fillLevel / 60, 1);
 const brightness = 1 + Math.max(fillLevel - 60, 0) / 80;
 const mix = (focused, studio) => (focused + (studio - focused) * fill) * brightness;

 if (lighting === "neutral-insect") return <>
  <hemisphereLight color="#ffffff" groundColor="#e0dcd7" intensity={mix(.22, 2.7)}/>
  <directionalLight position={[2,3,4]} intensity={mix(2.25, 3.3)}/>
  <directionalLight position={[-3,1,2]} intensity={mix(.12, 1.45)}/>
  <directionalLight position={[-1,2,-4]} intensity={mix(.12, .72)}/>
 </>;

 if (lighting === 'balanced') return <>
  <hemisphereLight color="#fff7ef" groundColor="#d2c7c2" intensity={mix(.2, 2.8)}/>
  <directionalLight position={[1,2,4]} intensity={mix(2.25, 3.6)}/>
  <directionalLight position={[-1,2,-4]} intensity={mix(.12, 3.3)}/>
 </>;
 return <>
  <ambientLight intensity={mix(.22, .65)}/>
  <directionalLight position={[2,3,4]} intensity={mix(2.25, 1.6)}/>
  <directionalLight position={[-3,1,-2]} intensity={mix(.12, .5)}/>
 </>;
}

// Unit-sphere directions: the view rotation moves the sky, but camera translation
// and model rotation do not. This never participates in geometry bounds or lighting.
function AstronomySky() {
 const stars=useMemo(()=>{
  let seed=97153;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const positions=new Float32Array(1440*3), luminosity=new Float32Array(1440);
  for(let i=0;i<luminosity.length;i++){
   const y=random()*2-1, angle=random()*2*Math.PI, r=Math.sqrt(1-y*y);
   positions.set([r*Math.cos(angle),y,r*Math.sin(angle)],i*3);
   luminosity[i]=.045+.24*Math.pow(random(),3.2);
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
   gl_PointSize=1.0+strength*2.3;
  }`;
 const fragmentShader=`
  varying float strength;
  void main(){
   float falloff=1.0-smoothstep(.12,.50,length(gl_PointCoord-.5));
   gl_FragColor=vec4(vec3(.78,.82,.9)*strength*falloff,1.0);
  }`;
 return <points frustumCulled={false} renderOrder={-100} raycast={()=>null}>
  <bufferGeometry>
   <bufferAttribute attach="attributes-position" args={[stars.positions,3]}/>
   <bufferAttribute attach="attributes-luminosity" args={[stars.luminosity,1]}/>
  </bufferGeometry>
  <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} depthTest={false} depthWrite={false} toneMapped={false}/>
 </points>;
}

function Scene({model, structures, selection, reducedMotion, command, onSelect, onContextLost, autoRotate, heldRotation, regions, selectedRegion, onSelectRegion, onClearRegion, onLearnRegion, showRegions, preserveMaterials, orbitOptions={}, interactionMode='standard', lighting, fillLevel, onViewState, astronomy}) {
 const controls = useRef(); const bounds = useBounds(); const {camera, gl, invalidate,size} = useThree();
 const frontWindow=useMemo(()=>frontOrbitWindow(orbitOptions),[orbitOptions]);
 const resetFront=()=>{camera.aspect=size.width/Math.max(1,size.height);camera.updateProjectionMatrix();bounds.refresh(model).clip();const fit=bounds.getSize(),direction=new Vector3(...orbitOptions.frontDirection).normalize();bounds.moveTo(fit.center.clone().addScaledVector(direction,fit.distance)).lookAt({target:fit.center});invalidate();};
 useEffect(()=>{if(frontWindow)resetFront();},[model,frontWindow,bounds,size.width,size.height]);
 const subject = useRef(null);
 useFrame((_,delta)=>{if(astronomy&&autoRotate&&!reducedMotion&&!heldRotation&&subject.current) subject.current.rotation.y+=.0628*Math.min(delta,.05);});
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
 useFrame(()=>{if(frontWindow&&controls.current){const orbit=controls.current,offset=camera.position.clone().sub(orbit.target),actual=new Spherical().setFromVector3(offset),limited=clampFrontOrbit(actual,frontWindow);if(Math.abs(actual.theta-limited.theta)>1e-8||Math.abs(actual.phi-limited.phi)>1e-8){actual.theta=limited.theta;actual.phi=limited.phi;camera.position.copy(new Vector3().setFromSpherical(actual).add(orbit.target));orbit.update();invalidate();}}if(onViewState&&controls.current){const object=model.children[0]||model;onViewState({frame:++viewFrame.current,theta:controls.current.getAzimuthalAngle(),phi:controls.current.getPolarAngle(),orbitWindow:frontWindow,position:camera.position.toArray(),distance:camera.position.distanceTo(controls.current.target),fov:camera.fov,scale:object.getWorldScale(viewScale).toArray(),target:controls.current.target.toArray()});}});
 useEffect(() => {
  const canvas=gl.domElement;
  const lost=event => {event.preventDefault();onContextLost();};
  canvas.addEventListener('webglcontextlost',lost);
  return () => canvas.removeEventListener('webglcontextlost',lost);
 }, [gl, onContextLost]);
 useEffect(() => {
  const orbit = controls.current; if (!orbit || !command) return;
  if(interactionMode==='rotation-only'&&!['left','right','up','down','reset'].includes(command.type))return;
  if (command.type==='reset') {if(frontWindow)resetFront();else bounds.refresh().clip().fit();invalidate();return;}
  // Match a real pointer interaction so Bounds cancels any pending initial fit.
  orbit.dispatchEvent({type:'start'});
  const offset = camera.position.clone().sub(orbit.target), spherical=new Spherical().setFromVector3(offset);
  if (command.type==='left') spherical.theta-=.15;
  if (command.type==='right') spherical.theta+=.15;
  if (command.type==='up') spherical.phi=Math.max(.08,spherical.phi-.15);
  if (command.type==='down') spherical.phi=Math.min(Math.PI-.08,spherical.phi+.15);
  if (command.type==='in') spherical.radius*=.85;
  if (command.type==='out') spherical.radius/=.85;
  const limited=clampFrontOrbit(spherical,frontWindow);spherical.theta=limited.theta;spherical.phi=limited.phi;camera.position.copy(new Vector3().setFromSpherical(spherical).add(orbit.target));
  if (command.type.startsWith('pan-')) {
   const right=new Vector3().setFromMatrixColumn(camera.matrix,0).multiplyScalar(spherical.radius*.06*(command.type==='pan-left'?-1:1));
   camera.position.add(right);orbit.target.add(right);
  }
  orbit.update();orbit.dispatchEvent({type:'end'});invalidate();
 }, [command,camera,bounds,invalidate,interactionMode,frontWindow]);
 return <><ModelLights lighting={lighting} fillLevel={fillLevel}/><group rotation={orbitOptions.modelTilt}><group ref={subject}><Heart lighting={lighting} preserveMaterials={preserveMaterials} highDetail={orbitOptions.highDetail} model={model} structures={structures} selection={selection} onSelect={onSelect}/><StudioHotspots model={model} regions={regions} selectedRegion={selectedRegion} onSelectRegion={onSelectRegion} onClearRegion={onClearRegion} onLearnRegion={onLearnRegion} hidden={!showRegions || selection.hidden.length>0}/></group></group><OrbitControls ref={controls} makeDefault enableZoom={interactionMode!=='rotation-only'&&orbitOptions.enableZoom!==false} enableRotate autoRotate={Boolean(!astronomy && autoRotate && !rotating && !reducedMotion)} autoRotateSpeed={.6} enableDamping={!reducedMotion} dampingFactor={.12} minDistance={orbitOptions.minDistance??0} maxDistance={orbitOptions.maxDistance??Infinity} minAzimuthAngle={frontWindow?.minTheta??-Infinity} maxAzimuthAngle={frontWindow?.maxTheta??Infinity} minPolarAngle={frontWindow?.minPhi??0} maxPolarAngle={frontWindow?.maxPhi??Math.PI} enablePan={interactionMode!=='rotation-only'&&orbitOptions.enablePan!==false}/></>;
}
// Canvas fallback is mounted as DOM children even when WebGL works. It must stay side-effect free.
export function GraphicsFallback(){return <p role="alert">3D graphics are unavailable in this browser.</p>;}
export default function StudioViewport(props) {
 const highDetail = props.orbitOptions?.highDetail;
 return <ViewportBoundary onError={props.onError}><Canvas aria-label={props.label||"Interactive organ model"} frameloop={(props.autoRotate || props.heldRotation) && !props.reducedMotion ? "always" : "demand"} gl={highDetail ? {toneMapping: AgXToneMapping} : undefined} dpr={[1, highDetail ? 2.5 : 1.5]} camera={{position:[0,0,2],near:.001,far:100}} fallback={<GraphicsFallback/>}>{props.astronomy&&<AstronomySky/>}<Bounds fit={!frontOrbitWindow(props.orbitOptions)} clip observe={!frontOrbitWindow(props.orbitOptions)} margin={1.15} maxDuration={props.reducedMotion ? 0 : .35}><Scene {...props}/></Bounds></Canvas></ViewportBoundary>;
}

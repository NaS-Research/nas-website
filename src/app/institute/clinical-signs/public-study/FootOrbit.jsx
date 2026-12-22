'use client';

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {footFloor, footSurface, footCameraFrame} from './FootSurfaces.mjs';

// One fixed topology. Changing the clinical state affects only the position and
// normal deltas on the original mesh, never the camera, scale or lighting.
export default function FootOrbit({model, affected, angle, onUnavailable, skinDetail}) {
  const host = useRef(null);
  const update = useRef(null);
  const weight = useRef(Number(affected));
  const [ready,setReady] = useState(false);
  useLayoutEffect(()=>{
    weight.current = Number(affected);
    update.current?.();
  },[affected]);

  useEffect(()=>{
    const el=host.current;
    const abort=new AbortController();
    const {signal}=abort;
    let renderer, scene, observer, detailMap, frame=0;
    const fail=()=>{if(!signal.aborted) onUnavailable();};
    const timeout=setTimeout(fail,25000);
    let painted=false;
    async function mount() {
      const [T,{GLTFLoader},{MeshoptDecoder}]=await Promise.all([
        import('three'),import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/libs/meshopt_decoder.module.js'),
      ]);
      if (signal.aborted) return;
      renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
      renderer.setClearColor(getComputedStyle(el).backgroundColor);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      const canvas=renderer.domElement;
      canvas.addEventListener('webglcontextlost',fail,{signal});
      const response=await fetch(model,{signal});
      if (!response.ok) throw Error('Unable to load foot model');
      const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
        .parseAsync(await response.arrayBuffer(),'');
      const foot=gltf.scene.children[0];
      if (signal.aborted) {
        foot.geometry?.dispose();
        foot.material?.dispose();
        return;
      }
      scene=new T.Scene();
      scene.add(gltf.scene);
      const index=foot.morphTargetDictionary?.['Peripheral edema'];
      if(!foot.isMesh || index!==0 || foot.morphTargetInfluences.length!==1 ||
         !foot.geometry.morphAttributes.normal?.length) throw Error('Missing paired foot geometry');
      detailMap=footSurface(T,foot,skinDetail.current);
      const center=new T.Vector3(0,.074,-.078);
      scene.add(footFloor(T,foot.geometry,center),new T.HemisphereLight(0xfff8f2,0xb6a8a0,.90));
      const light=(x,y,z,power,color)=>{
        const source=new T.DirectionalLight(color,power);
        source.position.set(x,y,z);
        source.target.position.copy(center);
        scene.add(source,source.target);
        return source;
      };
      light(-.245,.495,-.27,2.52,0xfff9ee);
      light(.32,.21,-.19,.89,0xe8f4ff);
      light(.33,.255,.285,1.18,0xe5f4ff);

      const camera=new T.OrthographicCamera(-.1485,.1485,.13365,-.13365,.01,5);
      const initialYaw=angle===1 ? 0 : angle===2 ? -Math.PI/2 : -.83;
      const initialPitch=angle===1 ? .625 : angle===2 ? .136 : .395;
      let yaw=initialYaw,pitch=initialPitch,drag;
      const frameAt=footCameraFrame(foot.geometry,center);
      const {degToRad:rad,clamp}=T.MathUtils;
      function draw() {
        if(signal.aborted) return;
        const w=el.clientWidth,h=el.clientHeight;
        if(!w||!h) return;
        const before=renderer.getSize(new T.Vector2());
        if(before.x!==w||before.y!==h) renderer.setSize(w,h,false);
        const bounds=frameAt(yaw,pitch,w/h);
        Object.assign(camera,bounds);
        camera.position.set(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw)*Math.cos(pitch)).add(center);
        camera.lookAt(center);
        camera.updateProjectionMatrix();
        foot.morphTargetInfluences[index]=weight.current;
        renderer.render(scene,camera);
        if(!painted){
          painted=true;
          clearTimeout(timeout);
          setReady(true);
        }
        el.dataset.view=[yaw,pitch].map(x=>x.toFixed(6)).join(',');
        el.dataset.edema=String(foot.morphTargetInfluences[index]);
      }
      function turn(x,y) {
        yaw=clamp(x,rad(-93),rad(93));
        pitch=clamp(y,rad(7),rad(40));
        if(!frame) frame=requestAnimationFrame(()=>{frame=0;draw();});
      }
      canvas.tabIndex=0;
      canvas.setAttribute('aria-label','Right foot in 3D. Drag or press arrow keys to turn. Home resets the view.');
      canvas.addEventListener('pointerdown',e=>{
        if(!e.isPrimary || e.button!==0) return;
        canvas.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,yaw,pitch};
      },{signal});
      canvas.addEventListener('pointermove',e=>{
        if(!drag || !canvas.hasPointerCapture(e.pointerId)) return;
        turn(drag.yaw+(e.clientX-drag.x)*2/el.clientWidth,
          drag.pitch+(e.clientY-drag.y)/el.clientHeight);
      },{signal});
      canvas.addEventListener('lostpointercapture',()=>{drag=null;},{signal});
      canvas.addEventListener('keydown',e=>{
        if(e.altKey || e.ctrlKey || e.metaKey) return;
        const steps={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
        if(e.key==='Home') turn(initialYaw,initialPitch);
        else if(Object.hasOwn(steps,e.key)){
          const [x,y]=steps[e.key];
          turn(yaw+rad(x*6),pitch+rad(y*4));
        } else return;
        e.preventDefault();
      },{signal});
      el.append(canvas);
      update.current=draw;
      observer=new ResizeObserver(draw);
      observer.observe(el);
      draw();
    }
    mount().catch(fail);
    return ()=>{
      clearTimeout(timeout);
      abort.abort();
      update.current=null;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      scene?.traverse(o=>{
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        o.shadow?.dispose();
      });
      detailMap?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
    };
  },[model,angle,onUnavailable,skinDetail]);

  return <>
    <div className="foot-orbit" ref={host} data-ready={ready} data-front={angle===1}/>
    {ready ? <span className="hives-help" aria-hidden="true">Drag to turn</span>
      : <span className="hives-help" role="status">Loading 3D foot…</span>}
  </>;
}

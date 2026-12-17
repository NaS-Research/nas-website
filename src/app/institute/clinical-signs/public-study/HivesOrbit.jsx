'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* One mesh; switching skin changes material and shape, never camera. */
export default function HivesOrbit({model, affected, onUnavailable}) {
  const slot=useRef(null), api=useRef(null), initial=useRef(affected), errorRef=useRef(onUnavailable);
  const [status, setStatus]=useState('loading');
  useLayoutEffect(()=>{initial.current=!!affected; api.current?.set(!!affected);},[affected]);
  useEffect(()=>{errorRef.current=onUnavailable;},[onUnavailable]);
  useEffect(()=>{
    const host=slot.current;
    let dead=false,render=null,sc=null,control=null,obs=null,gltf=null;
    const disposer=()=>{if(!gltf)return;const mats=new Set(),textures=new Set();gltf.scene.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const m of [o.material].flat()){mats.add(m);Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});}});textures.forEach(t=>{t.dispose();t.source?.data?.close?.();});mats.forEach(m=>m.dispose());};
    const ok=()=>!dead&&host.isConnected;
    async function start(){
      const [T,{GLTFLoader},{OrbitControls}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js')]);if(!ok())return;
      render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});render.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=2.45;const canvas=render.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none';canvas.tabIndex=0;canvas.setAttribute('aria-label','3D forearm. Drag or use arrow keys to rotate. Press Home to reset.');host.append(canvas);canvas.addEventListener('webglcontextlost',()=>{if(ok()) errorRef.current?.();});
      sc=new T.Scene();sc.background=new T.Color('#111314');const camera=new T.OrthographicCamera(-.55,.55,.31,-.31,.01,20);
      const lamp=(x,y,z,l,c)=>{const v=new T.DirectionalLight(c,l);v.position.set(x,y,z);sc.add(v);};
      lamp(-4,5,-6,2.2,0xfff5ed);lamp(5,1,-2,.75,0xe4eefb);lamp(-2,4,4,1.35,0xfff4ea);sc.add(new T.HemisphereLight(0xe5eaf2,0x806859,.95));
      control=new OrbitControls(camera,canvas);control.enableDamping=false;control.enablePan=false;control.minZoom=.8;control.maxZoom=1.75;control.rotateSpeed=.55;control.zoomSpeed=.65;
      // Keep both skin states on the teaching side of the wrist.
      const opening = new T.Vector3(.34,.12,-1).normalize().multiplyScalar(2);
      const center = new T.Spherical().setFromVector3(opening);
      const yaw = T.MathUtils.degToRad(15), pitch = T.MathUtils.degToRad(5);
      control.minAzimuthAngle = center.theta - yaw;
      control.maxAzimuthAngle = center.theta + yaw;
      control.minPolarAngle = center.phi - pitch;
      control.maxPolarAngle = center.phi + pitch;
      function reset() {
        camera.zoom = 1;
        control.target.set(.006, .51, 0);
        camera.position.copy(control.target).add(opening);
        control.update();
        camera.updateProjectionMatrix();
      }
      function draw() {
        if (!ok() || !render) return;
        const width = host.clientWidth, height = host.clientHeight;
        if (width === 0 || height === 0) return;
        const aspect = width / height;
        const halfHeight = Math.max(.55, .32 / aspect);
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.left = -aspect * halfHeight;
        camera.right = aspect * halfHeight;
        camera.updateProjectionMatrix();
        const pixelRatio = render.getPixelRatio();
        if (canvas.clientWidth !== width || canvas.clientHeight !== height ||
            canvas.width !== Math.floor(width * pixelRatio) ||
            canvas.height !== Math.floor(height * pixelRatio)) {
          render.setSize(width, height, false);
        }
        render.render(sc, camera);
        host.dataset.angle = control.getAzimuthalAngle().toFixed(3);
        host.dataset.polar = control.getPolarAngle().toFixed(3);
      }
      const t=new T.Vector3(),sp=new T.Spherical();
      canvas.onkeydown=(ev)=>{if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','=','-'].includes(ev.key))return;ev.preventDefault();if(ev.key==='Home')reset();else if(['+','=','-'].includes(ev.key)){camera.zoom=T.MathUtils.clamp(camera.zoom*(ev.key==='-'?.9:1.10),control.minZoom,control.maxZoom);camera.updateProjectionMatrix();}else{sp.setFromVector3(t.copy(camera.position).sub(control.target));if(ev.key==='ArrowLeft')sp.theta-=.14;if(ev.key==='ArrowRight')sp.theta+=.14;if(ev.key==='ArrowUp')sp.phi-=.06;if(ev.key==='ArrowDown')sp.phi+=.06;sp.theta=T.MathUtils.clamp(sp.theta,control.minAzimuthAngle,control.maxAzimuthAngle);sp.phi=T.MathUtils.clamp(sp.phi,control.minPolarAngle,control.maxPolarAngle);camera.position.copy(control.target).add(t.setFromSpherical(sp));control.update();}draw();};
      reset();control.addEventListener('change',draw);obs=new ResizeObserver(draw);obs.observe(host);draw();
      gltf=await new GLTFLoader().loadAsync(model);if(!ok()){disposer();return;}
      // Apply the matched views’ gentle sRGB highlight rolloff after tone mapping.
      // One scalar per pixel keeps channel differences and the welt color cues intact.
      gltf.scene.traverse(o=>{
        if (!o.isMesh) return;
        for (const material of [o.material].flat()) {
          material.onBeforeCompile = shader => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <colorspace_fragment>', `
              #include <colorspace_fragment>
              float luminanceCode = dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722)) * 255.0;
              float highlight = smoothstep(138.0, 220.0, luminanceCode);
              gl_FragColor.rgb = max(vec3(0.0), gl_FragColor.rgb - vec3(highlight * (12.0 / 255.0)));
            `);
          };
        }
      });
      sc.add(gltf.scene);
      function set(value){gltf.scene.traverse(o=>{if(!o.isMesh)return;if(o.morphTargetInfluences?.length)o.morphTargetInfluences[0]=value?1:0;for(const m of [o.material].flat()){const use=value&&!!o.geometry.getAttribute('color');if(!!m.vertexColors!==use){m.vertexColors=use;m.needsUpdate=true;}}});host.dataset.skin=value?'hives':'typical';draw();}
      api.current={set};set(initial.current);setStatus('ready');
    }
    start().catch(()=>{if(!ok())return;errorRef.current?.();});
    return ()=>{dead=true;api.current=null;obs?.disconnect();control?.dispose();disposer();if(render){render.dispose();render.forceContextLoss();render.domElement.remove();}};
  },[model]);
  return <div style={{position:'absolute',inset:0,background:'transparent',borderRadius:'inherit',overflow:'hidden'}}>
    <div ref={slot} data-hives-orbit="" style={{visibility:status==="ready"?"visible":"hidden",position:'absolute',inset:0}}/>
    {status!=='ready'&&<div role="status" style={{position:'absolute',bottom:20,left:20,color:'#e2e2e2',fontSize:14,pointerEvents:'none'}}>Loading 3D forearm…</div>}
  </div>;
}

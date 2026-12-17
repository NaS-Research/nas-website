'use client';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';

// Revision 4 uses a normalized RGB triplet plus its original linear gain.
// Reassemble before rendering so the light centers survive the glTF 0–1 color range.
function prepareSkin(T, mesh) {
  const {geometry} = mesh;
  const tint = geometry.getAttribute('color');
  if (!tint) return;
  const gain = geometry.getAttribute('_wheal_gain');
  if (!gain || gain.count !== tint.count) throw Error('Expected the Revision 4 forearm');
  const rgb = new Float32Array(tint.count * 3);
  for (let i = 0; i < tint.count; i++) {
    const k = gain.getX(i);
    rgb[3*i] = tint.getX(i)*k;
    rgb[3*i + 1] = tint.getY(i)*k;
    rgb[3*i + 2] = tint.getZ(i)*k;
  }
  geometry.setAttribute('color', new T.BufferAttribute(rgb, 3));

  const source = mesh.material;
  const skin = new T.MeshPhysicalMaterial();
  T.MeshStandardMaterial.prototype.copy.call(skin, source);
  skin.specularIntensity = .27;
  skin.clearcoat = 0;
  skin.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor = max(.695, roughnessFactor);').replace(
      '#include <colorspace_fragment>',
      '#include <colorspace_fragment>\n' +
      'gl_FragColor.rgb = clamp((gl_FragColor.rgb - 0.45)*1.14 + 0.45, 0.0, 1.0);');
  };
  mesh.material = skin;
  source.dispose();
}

export default function HivesOrbit({model, affected, onUnavailable}) {
  const slot = useRef(null), api = useRef(null), initial = useRef(affected), fail = useRef(onUnavailable);
  const [ready, setReady] = useState(false);
  const [detail, setDetail] = useState(false);
  useLayoutEffect(() => {
    initial.current = !!affected;
    api.current?.set(!!affected);
  }, [affected]);
  useEffect(() => {fail.current = onUnavailable;}, [onUnavailable]);
  useEffect(() => {
    const host = slot.current;
    let dead = false, renderer, controls, observer, gltf;
    const active = () => !dead && host.isConnected;
    const dispose = () => {
      const materials = new Set(), textures = new Set();
      gltf?.scene.traverse(o => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          materials.add(m);
          Object.values(m).forEach(v => { if (v?.isTexture) textures.add(v); });
        }
      });
      textures.forEach(t => {t.dispose(); t.source?.data?.close?.();});
      materials.forEach(m => m.dispose());
    };
    async function start() {
      const [T, {GLTFLoader}, {OrbitControls}] = await Promise.all([
        import('three'), import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/controls/OrbitControls.js'),
      ]);
      if (!active()) return;
      renderer = new T.WebGLRenderer({antialias:true, powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = T.AgXToneMapping;
      renderer.toneMappingExposure = 3.49;
      const canvas = renderer.domElement;
      canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', '3D hand and forearm. Drag or use arrow keys to rotate. Plus and minus zoom toward the wrist. Home resets the view.');
      host.append(canvas);
      canvas.addEventListener('webglcontextlost', () => { if (active()) fail.current?.(); });
      const scene = new T.Scene();
      scene.background = new T.Color('#171a1d');
      const lamp = (x,y,z,intensity,color) => {
        const light = new T.DirectionalLight(color, intensity);
        light.position.set(x,y,z);
        scene.add(light);
      };
      lamp(.81,.90,-.52,3.73,0xc9e7fc);
      lamp(-.69,-.06,-.82,1.03,0xd3eaff);
      lamp(-.75,.41,.73,1.33,0xffebdc);
      scene.add(new T.HemisphereLight(0xffffff,0xd8c6b2,.53));

      // Orbit the dorsal teaching side only. Compose the display camera separately
      // so its roll and wrist focus never alter the anatomical orbit limits.
      const pivot = new T.OrthographicCamera(-1,1,1,-1,.01,20);
      const view = pivot.clone(), shift = new T.Vector3();
      const full = new T.Vector3(.028,.586,-.020);
      const wrist = new T.Vector3(.052,.260,-.077);
      const opening = new T.Vector3(.34,.12,-1).normalize().multiplyScalar(2);
      const center = new T.Spherical().setFromVector3(opening);
      const yaw = T.MathUtils.degToRad(15), pitch = T.MathUtils.degToRad(5);
      const clamp = T.MathUtils.clamp, maxZoom = 2.4;
      controls = new OrbitControls(pivot,canvas);
      Object.assign(controls, {
        enablePan:false, enableDamping:false, minZoom:1, maxZoom, rotateSpeed:.55, zoomSpeed:.65,
        minAzimuthAngle:center.theta-yaw, maxAzimuthAngle:center.theta+yaw,
        minPolarAngle:center.phi-pitch, maxPolarAngle:center.phi+pitch,
      });
      function reset() {
        pivot.zoom = 1;
        controls.target.copy(full);
        pivot.position.copy(full).add(opening);
        controls.update();
        pivot.updateProjectionMatrix();
      }
      function draw() {
        if (!active() || !gltf) return;
        const w=host.clientWidth, h=host.clientHeight;
        if (w===0 || h===0) return;
        const ar = w/h;
        const fraction = clamp((pivot.zoom-1)/(maxZoom-1),0,1);
        const angle = T.MathUtils.degToRad(clamp(45+(ar-1)*49,0,65));
        const c = Math.cos(angle), s = Math.sin(angle);
        // Reserve fingertip clearance through both orbit stops on narrow and wide displays.
        const span = 1.075 * Math.max(.827*c+.168*s, (.806*s+.214*c)/ar, .615/ar, .667);
        const detailSpan = Math.max(.405,.295/ar);
        const half = .5/((1-fraction)/span + fraction/detailSpan);
        shift.copy(wrist).sub(full).multiplyScalar(fraction);
        view.position.copy(pivot.position).add(shift);
        view.quaternion.copy(pivot.quaternion);
        view.rotateZ(angle*(1-fraction));
        view.top=half; view.bottom=-half; view.left=-ar*half; view.right=ar*half;
        view.updateProjectionMatrix();
        if (canvas.width !== Math.floor(w*renderer.getPixelRatio()) || canvas.height !== Math.floor(h*renderer.getPixelRatio())) {
          renderer.setSize(w,h,false);
        }
        renderer.render(scene,view);
        host.dataset.angle = controls.getAzimuthalAngle().toFixed(3);
        host.dataset.polar = controls.getPolarAngle().toFixed(3);
        host.dataset.zoom = pivot.zoom.toFixed(3);
        setDetail(fraction > .5);
      }
      function zoom(value) {
        pivot.zoom = clamp(value,1,maxZoom);
        pivot.updateProjectionMatrix();
        draw();
      }
      canvas.onkeydown = event => {
        const k = event.key;
        if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','=','-'].includes(k)) return;
        event.preventDefault();
        if (k==='Home') {reset(); draw(); return;}
        if (['+','=','-'].includes(k)) {zoom(pivot.zoom*(k==='-' ? .84 : 1.19)); return;}
        const sp = new T.Spherical().setFromVector3(pivot.position.clone().sub(controls.target));
        if (k==='ArrowLeft') sp.theta-=.14;
        if (k==='ArrowRight') sp.theta+=.14;
        if (k==='ArrowUp') sp.phi-=.06;
        if (k==='ArrowDown') sp.phi+=.06;
        sp.theta=clamp(sp.theta,controls.minAzimuthAngle,controls.maxAzimuthAngle);
        sp.phi=clamp(sp.phi,controls.minPolarAngle,controls.maxPolarAngle);
        pivot.position.setFromSpherical(sp).add(controls.target);
        controls.update();
        draw();
      };
      reset();
      gltf = await new GLTFLoader().loadAsync(model);
      if (!active()) {dispose(); return;}
      gltf.scene.traverse(o => { if (o.isMesh) prepareSkin(T,o); });
      scene.add(gltf.scene);
      function set(value) {
        gltf.scene.traverse(o => {
          if (!o.isMesh) return;
          if (o.morphTargetInfluences?.length) o.morphTargetInfluences[0] = value ? 1 : 0;
          const use = value && !!o.geometry.getAttribute('color');
          if (o.material.vertexColors !== use) {
            o.material.vertexColors = use;
            o.material.needsUpdate = true;
          }
        });
        host.dataset.skin = value ? 'hives' : 'typical';
        draw();
      }
      controls.addEventListener('change',draw);
      observer = new ResizeObserver(draw);
      observer.observe(host);
      api.current = {set,focus:near=>zoom(near ? maxZoom : 1)};
      set(initial.current);
      setReady(true);
    }
    start().catch(() => {if (active()) fail.current?.();});
    return () => {
      dead=true; api.current=null; observer?.disconnect(); controls?.dispose(); dispose();
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      }
    };
  }, [model]);
  return <div style={{position:'absolute',inset:0,background:'#171a1d',overflow:'hidden'}}>
    <div ref={slot} data-hives-orbit="" style={{visibility:ready?'visible':'hidden',position:'absolute',inset:0}}/>
    {ready ? <button type="button" className="hives-focus" onClick={()=>api.current?.focus(!detail)}
      style={{position:'absolute',left:8,top:8,minHeight:44,padding:'0 11px',border:'1px solid #ffffff42',borderRadius:24,background:'#151719ed',fontSize:13,color:'#f6e6cd',cursor:'pointer'}}>
      {detail ? 'Full hand' : 'Wrist detail'}
    </button> : <div role="status" style={{position:'absolute',bottom:20,left:20,color:'#e2e2e2',fontSize:14}}>Loading 3D forearm…</div>}
  </div>;
}

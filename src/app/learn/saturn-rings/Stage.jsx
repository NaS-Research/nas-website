"use client";
import {useEffect,useRef,useState} from "react";
import * as T from "three";
import {mergeVertices} from "three/addons/utils/BufferGeometryUtils.js";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {applySaturnShadow} from "@/lib/anatomy-studio/saturn-light.mjs";

const url="https://d2jscton1nmbq9.cloudfront.net/models/saturn/79098764d4c9cb717c4f95b269df38ac6621704d1f9d56b9339697a7e10d235f/web.glb";
let original;
function model(){
  return original ??= new GLTFLoader().loadAsync(url).catch(error=>{original=null;throw error});
}
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function rng(){
  let seed=81023;
  return ()=> (seed=seed*16807%2147483647)/2147483647;
}
function debris(){
  const random=rng(), field=new T.Scene(), obj=new T.Object3D();
  const sun=new T.DirectionalLight(0xffefd9,3.9);
  sun.position.set(-7,5,2);
  field.add(sun,new T.HemisphereLight(0xbce0ff,0x253d64,1.05));
  const rim=new T.DirectionalLight(0x93caff,3.1);
  rim.position.set(4,1,-5);
  field.add(rim);
  field.fog=new T.FogExp2(0x101925,.007);
  const dust=[];
  for(let i=0;i<22000;i++){
    let x=random()*142-71;
    if(Math.abs(x-15)<4||Math.abs(x+24)<1) continue;
    dust.push(x,(random()-.5)*2.6,random()*150-85);
  }
  const points=new T.BufferGeometry();
  points.setAttribute("position",new T.Float32BufferAttribute(dust,3));
  const sparkle=new T.PointsMaterial({color:0xcadbea,size:.07,transparent:true,opacity:.75,depthWrite:false});
  sparkle.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>","diffuseColor.a *= 1.0-smoothstep(.16,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>")};
  field.add(new T.Points(points,sparkle));
  const frost=new Uint8Array(512*512);
  const noise=rng();
  for(let i=0;i<frost.length;i++)frost[i]=noise()*255;
  const texture=new T.DataTexture(frost,512,512,T.RedFormat);
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
  field.userData.frost=texture;
  for(let v=0;v<9;v++){
    const base=new T.IcosahedronGeometry(1,v<3?15:2);base.deleteAttribute("normal");const geo=mergeVertices(base);base.dispose();
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      const r=1+.14*Math.cos(4*x+v)*Math.sin(5*y+v)+.085*Math.sin(z*9+x*7)+.035*Math.cos(17*y+12*x+v)+.017*Math.sin(31*z+7*y+v)*Math.cos(19*x);
      pos.setXYZ(j,x*r,y*r,z*r);
    }
    geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({roughness:.58,metalness:.04,bumpMap:v<3?texture:null,bumpScale:.35});
    const count=v<3?72:610;
    const mesh=new T.InstancedMesh(geo,mat,count);
    for(let i=0;i<count;i++){
      let x=random()*116-58,z=random()*140-78,y=(random()-.5)*3.6;
      let r=v<3?.42+random()**3*1.28:.07+random()**3*.54;
      if(Math.abs(x-15)<4||Math.abs(x+24)<1||Math.hypot(x,z)<8)r*=.08;
      if(v<3&&i===0)[x,y,z,r]=[[-2.6,.22,1.2,1.65],[2.4,-.15,-1.4,1.12],[.5,-1.3,3.1,.61]][v];
      obj.position.set(x,y,z);
      obj.scale.set(r,r*(.58+random()*.42),r*(.73+random()*.55));
      obj.rotation.set(random()*6,random()*6,random()*6);
      obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);
      mesh.setColorAt(i,new T.Color(random()<.065?0x957661:0xc9e4fa).multiplyScalar(.55+random()*.55));
    }
    field.add(mesh);
  }
  return field;
}

export default function Stage({mode,angle=30,turn=0,zoom=0}){
  const ref=useRef(null),values=useRef({angle,turn,zoom}), refresh=useRef(null);
  const [error,fail]=useState(false);
  useEffect(()=>{values.current={angle,turn,zoom};refresh.current?.()},[angle,turn,zoom]);
  useEffect(()=>{
    const canvas=ref.current, hero=mode==="hero", flight=mode==="flight";
    let renderer, system, globe, ice, frame, disposed=false, visible=false;
    let azimuth=0, last=0;
    const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);
    const nearCamera=new T.PerspectiveCamera(47,2,.05,300);
    const scene=new T.Scene(), owned=[];
    const light=new T.DirectionalLight(0xfff3e1,3.05);
    light.position.set(-5,5,6);
    scene.add(light,new T.HemisphereLight(0xe4eaff,0x766153,.78));
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function unavailable(){if(!disposed)fail(true)}
    try {
      renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!hero,alpha:false,powerPreference:"low-power"});
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.setClearColor(0x000000);
    } catch {unavailable();return}
    const markers=[];
    if(mode==="angle"){
      for(const [r,color] of [[1.68,0xffbb3a],[2.16,0x72efff]]){
        const marker=new T.Mesh(new T.SphereGeometry(.036,24,16),new T.MeshBasicMaterial({color}));
        marker.renderOrder=5;scene.add(marker);markers.push(marker);
        owned.push(marker.geometry,marker.material);
      }
    }
    function render(now){
      frame=0;
      if(!visible||disposed||!system)return;
      const {angle,turn,zoom}=values.current;
      const dt=last?Math.min(.08,(now-last)/1000):0;
      last=now;
      const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
      const z=zoom/100;
      const scale=flight?Math.pow(18,smooth(z,0,.62)):1;
      const width=Math.max(4.98,(hero?3.65:3.52)*aspect)/scale;
      camera.left=-width/2;camera.right=width/2;
      camera.top=width/(2*aspect);camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      if(hero&&!motion.matches)azimuth+=dt*.16;
      // Rotate the globe on its axis, with a slow camera pass around the tilted system.
      system.rotation.set(0,0,hero?-.43:flight?.25:0);
      globe.rotation.y=hero?azimuth*2.8:.4;
      const elevation=(hero?17:flight?34:angle)*Math.PI/180;
      const target=new T.Vector3();
      if(flight)target.set(1.755,0,0).applyQuaternion(system.quaternion).multiplyScalar(smooth(z,0,.38));
      camera.position.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)).multiplyScalar(10).add(target);
      camera.lookAt(target);
      markers.forEach((dot,i)=>{
        const r=i?2.16:1.68,t=turn*.02*Math.PI*(1.68/r)**1.5;
        dot.position.set(r*Math.cos(t),0,r*Math.sin(t));
        dot.visible=Math.abs(angle)>1;
      });
      if(flight)system.traverse(node=>{if(node.isMesh&&node!==globe)node.material.opacity=1-smooth(z,.35,.62)});
      if(!flight||z<.62)renderer.render(scene,camera);
      if(flight&&z>.35){
        ice??=debris();
        const mix=smooth(z,.35,.62),p=(z-.35)/.65;
        const distance=84*Math.pow(.103,p);
        const dip=1.03-.79*smooth(p,0,1);
        nearCamera.aspect=aspect;nearCamera.updateProjectionMatrix();
        nearCamera.position.set((1-p)*-3,distance*Math.sin(dip),distance*Math.cos(dip));
        nearCamera.lookAt(0,0,0);
        nearCamera.rotateZ(.23*(1-p));
        // Fade in the resolvable ice field as the broad ring fills the frame.
        if(mix<1){
          renderer.autoClear=false;renderer.clearDepth();
          ice.traverse(m=>{if(m.material){m.material.transparent=true;m.material.opacity=mix*(m.isPoints ? .75 : 1)}});
        }else{
          ice.traverse(m=>{if(m.material){m.material.transparent=!!m.isPoints;m.material.opacity=m.isPoints?.75:1}});
        }
        renderer.render(ice,nearCamera);renderer.autoClear=true;
      }
      if(hero&&!motion.matches)schedule();
    }
    function schedule(){if(visible&&system&&!frame&&!disposed)frame=requestAnimationFrame(render)}
    refresh.current=schedule;
    function size(){if(canvas.clientWidth){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);schedule()}}
    const resize=new ResizeObserver(size);
    resize.observe(canvas);
    const watcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;schedule()});
    watcher.observe(canvas);
    document.addEventListener("visibilitychange",schedule);window.addEventListener("pageshow",schedule);
    motion.addEventListener("change",schedule);
    canvas.addEventListener("webglcontextlost",unavailable);
    model().then(asset=>{
      if(disposed)return;
      system=asset.scene.children[0].clone(true);
      system.traverse(node=>{
        if(!node.isMesh)return;
        const m=node.material=node.material.clone();
        owned.push(m);
        if(m.name.includes("cloud bands"))globe=node;
        else {m.side=T.DoubleSide;m.depthWrite=false;}
        applySaturnShadow(m,node,{current:1},light.position.toArray());
      });
      if(!globe)throw Error("Missing Saturn globe");
      scene.add(system);size();
    }).catch(unavailable);
    return ()=>{
      disposed=true;refresh.current=null;cancelAnimationFrame(frame);
      resize.disconnect();watcher.disconnect();document.removeEventListener("visibilitychange",schedule);window.removeEventListener("pageshow",schedule);motion.removeEventListener("change",schedule);
      canvas.removeEventListener("webglcontextlost",unavailable);
      ice?.userData.frost.dispose();ice?.traverse(m=>{m.dispose?.();m.geometry?.dispose();m.material?.dispose()});
      owned.forEach(item=>item.dispose());renderer.dispose();
    };
  },[mode]);
  return <div className={"ring-stage ring-"+mode}>
    {error?<p role="status">3D requires WebGL 2. Open this preview in an updated browser with hardware acceleration enabled.</p>:
    <canvas ref={ref} role="img" aria-label={mode==="hero"?"Saturn rotating with its rings":mode==="flight"?"Approach to Saturn’s B ring, "+zoom+" percent":"Saturn’s rings at "+angle+" degrees"}/>}
  </div>;
}

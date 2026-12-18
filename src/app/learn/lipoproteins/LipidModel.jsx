"use client";
import {useEffect,useRef,useState} from "react";
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
const url="https://d2jscton1nmbq9.cloudfront.net/models/lipoprotein-cutaway/13565b9f4a1099d7cec512ba9a2c3efd296f6f86dd97a13bf978db897807c14e/web.glb";
let source;
const parts=[/^TG/,/^CE/,/Phospholipid|Sea glass/,/^Free cholesterol/,/^ApoB/];
export default function LipidModel({focus=-1}){
 const ref=useRef(null),selected=useRef(focus),wake=useRef(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{selected.current=focus;wake.current?.()},[focus]);
 useEffect(()=>{
  const canvas=ref.current, motion=matchMedia("(prefers-reduced-motion: reduce)");
  let renderer,mesh,frame,visible=false,disposed=false,time=0,last=0;
  function fail(){if(!disposed)setFailed(true)}
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{fail();return}
  const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
  camera.position.set(.38,.27,1).normalize().multiplyScalar(5);camera.lookAt(0,0,0);
  const light=new T.DirectionalLight(0xfff2dc,2.45),rim=new T.DirectionalLight(0xabe4ff,3);
  light.position.set(-4,5,4);rim.position.set(4,2,-3);
  world.add(light,rim,new T.HemisphereLight(0xf0fcff,0x685978,1.32));
  const materials=[];
  function draw(now){
   frame=0;if(!mesh||disposed||!visible)return;
   time+=last?Math.min(.06,(now-last)/1000):0;last=now;
   const i=selected.current;
   mesh.rotation.y=i<0?time*.23:Math.sin(time*.43)*.53;
   for(const [m,color] of materials){
    const active=parts[i]?.test(m.name);
    m.color.copy(color).multiplyScalar(i<0?1:active?1.22:.24);
    m.emissive.copy(color).multiplyScalar(active?.24:0);
   }
   renderer.render(world,camera);
   if(!motion.matches)request();
  }
  function request(){if(!frame&&visible&&mesh&&!disposed)frame=requestAnimationFrame(draw)}
  wake.current=request;
  const resize=new ResizeObserver(()=>{renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);request()});
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;request()});
  observer.observe(canvas);resize.observe(canvas);motion.addEventListener("change",request);
  canvas.addEventListener("webglcontextlost",fail);
  (source??=new GLTFLoader().loadAsync(url).catch(e=>{source=null;throw e})).then(asset=>{
   if(disposed)return;
   const obj=asset.scene.clone(true),box=new T.Box3().setFromObject(obj);
   obj.position.sub(box.getCenter(new T.Vector3()));
   mesh=new T.Group();mesh.add(obj);mesh.scale.setScalar(1.77/Math.max(...box.getSize(new T.Vector3()).toArray()));
   obj.traverse(n=>{if(n.isMesh){n.material=n.material.clone();materials.push([n.material,n.material.color.clone()])}});
   world.add(mesh);request();
  }).catch(fail);
  return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();motion.removeEventListener("change",request);canvas.removeEventListener("webglcontextlost",fail);materials.forEach(([m])=>m.dispose());renderer.dispose()};
 },[]);
 return failed?<p>Enable WebGL 2 to see the LDL cutaway.</p>:<canvas ref={ref} className="lp-model" role="img" aria-label="Rotating LDL-like particle with a cutaway exposing the core"/>;
}
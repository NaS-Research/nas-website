import {AgXToneMapping,Box3,BufferAttribute,BufferGeometry,Camera,Color,DirectionalLight,Group,HemisphereLight,Matrix3,NoToneMapping,OrthographicCamera,PerspectiveCamera,Quaternion,Points,PointsMaterial,Scene,Spherical,Vector3,WebGLRenderer} from "three";
import {parseModel,disposeModel} from "@/lib/anatomy-studio/model-scene.mjs";
import {withAstronomySpin} from "@/lib/anatomy-studio/astronomy-spin.mjs";
import {MILKY_WAY_EDGE_CAMERA} from "@/lib/anatomy-studio/milky-way-views.mjs";
import {applySaturnShadow} from "@/lib/anatomy-studio/saturn-light.mjs";
import {applyEarthLighting,earthDirection,earthSunPosition,loadEarthLayers} from "@/lib/anatomy-studio/earth-light.mjs";

const subjectFocal=49, sensor=36, sourceRatio=1310/860;
const COORDS={
  oblique:{az:57,elev:33,width:38,offset:.54},
  edge:{...MILKY_WAY_EDGE_CAMERA,width:35,offset:.49}
};
const source="/research/the-milky-way-collection/model-assets/galaxy";
export function createPreviewSurface(){
  const hidden=document.createElement("canvas");
  const gl=hidden.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"low-power"});
  if(!gl)throw Error("3D graphics are unavailable");
  const renderer=new WebGLRenderer({canvas:hidden,context:gl});
  return {hidden,gl,renderer,dispose(){renderer.dispose();renderer.forceContextLoss()}};
}
export async function createEditorialGalaxy(signal,surface,read){
  const {hidden,gl,renderer}=surface;
  let model;
  try{
    model=await parseModel(await read(source,signal),{id:"milky-way",viewProfile:{volumetricGalaxy:true}});
    if(signal.aborted)throw Error("Article view closed");
  } catch(error){
    if(model)disposeModel(model);
    throw error;
  }
  const scene=new Scene();scene.background=new Color(0);scene.add(model);
  const fov=2*Math.atan(sensor/(sourceRatio*2*subjectFocal))*180/Math.PI;
  const camera=new PerspectiveCamera(fov,sourceRatio,.05,160);
  const target=new Vector3(0,0,0),worldToField=new Matrix3();
  // The real star meshes and density box turn together about the model's
  // +Y disk normal. Ray samples for gas emission and stellar extinction
  // are transformed back into the same actual rotating density field.
  model.traverse(node=>{
   const material=node.material;
   if(node.isPoints&&material.uniforms?.weight){
    material.uniforms.weight.value*=.74;
    material.uniforms.worldToField={value:worldToField};
    material.fragmentShader=material.fragmentShader
      .replace("in vec3 starPosition;","in vec3 starPosition;\nuniform mat3 worldToField;")
      .replace("vec3 toward=starPosition-cameraPosition;","vec3 observer=worldToField*cameraPosition;\n vec3 toward=worldToField*starPosition-observer;")
      .replace("rayBox(cameraPosition,ray)","rayBox(observer,ray)")
      .replace("coefficients(cameraPosition+ray*","coefficients(observer+ray*");
    material.needsUpdate=true;
   }
   if(node.isMesh&&material.uniforms?.densityMap){
     material.uniforms.worldToField={value:worldToField};
     // The existing scientific shaders and actual sampled field remain in use.
     // Compression of the exposed core below is an article-only display curve.
     node.material.fragmentShader=node.material.fragmentShader
       .replace("in vec3 surface;","in vec3 surface;\nuniform mat3 worldToField;")
       .replace("vec3 ray=normalize(surface-cameraPosition);","vec3 observer=worldToField*cameraPosition;\n  vec3 ray=normalize(worldToField*surface-observer);")
       .replace("rayBox(cameraPosition,ray)","rayBox(observer,ray)")
       .replace("coefficients(cameraPosition+ray*","coefficients(observer+ray*")
       .replace("light*=1.64;","light*=1.39;")
       .replace("max(light.r,max(light.g,light.b))*.82","max(light.r,max(light.g,light.b))*1.05")
       .replace("clamp(ceil((t.y-t.x)*9.),80.,168.)","clamp(ceil((t.y-t.x)*7.),68.,136.)");
     node.material.needsUpdate=true;
   }
  });
  function paint(canvas,pose,yaw,pitch,spin=0){
    if(gl.isContextLost())throw Error("3D graphics unavailable");
    const rect=canvas.getBoundingClientRect();
    if(rect.width<2||rect.height<2)return false;
    const dpr=Math.min(1.1,window.devicePixelRatio||1), width=Math.min(1000,Math.round(rect.width*dpr)),height=Math.round(width*rect.height/rect.width);
    const srcHeight=Math.round(width/sourceRatio);
    if(hidden.width!==width||hidden.height!==srcHeight)renderer.setSize(width,srcHeight,false);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const {az,elev,width:sceneWidth,offset}=COORDS[pose];
    const a=(az+yaw)*Math.PI/180,e=(elev+pitch)*Math.PI/180,radius=sceneWidth*subjectFocal/sensor;
    camera.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(radius);
    camera.lookAt(target);
    const phase=spin*Math.PI/180,cs=Math.cos(phase),sn=Math.sin(phase);
    model.rotation.y=phase;worldToField.set(cs,0,-sn,0,1,0,sn,0,cs);
    const fieldScale=2*Math.tan(camera.fov*Math.PI/360);
    const energy=Math.max(.26,Math.min(1,(Math.min(width,1.55*srcHeight)/850)**1.35));
    model.traverse(node=>{
      if(!node.isPoints)return;
      node.material.uniforms.focalPixels.value=srcHeight/fieldScale;
      node.material.uniforms.pointEnergy.value=energy;
    });
    renderer.toneMapping=NoToneMapping;renderer.render(scene,camera);
    const ctx=canvas.getContext("2d",{alpha:false});
    // Crop to precisely the same position/ratio as the original poster box.
    if(srcHeight>=height)ctx.drawImage(hidden,0,(srcHeight-height)*offset,width,height,0,0,width,height);
    else {
      const cropWidth=Math.round(srcHeight*width/height);
      ctx.drawImage(hidden,(width-cropWidth)/2,0,cropWidth,srcHeight,0,0,width,height);
    }
    return true;
  }
  return {paint,dispose(){disposeModel(model)}};
}

const d2r=Math.PI/180,roll=-13*d2r;
function toBlender(vector){
 const up=vector.y;vector.y=-vector.z;vector.z=up;
}
export async function createEditorialBlackHole(signal,surface,read){
 const {hidden,gl,renderer}=surface;
 const model=await parseModel(await read("/research/the-milky-way-collection/model-assets/sagittarius",signal),{id:"sagittarius-a",viewProfile:{blackHoleLensing:true}});
 if(signal.aborted){disposeModel(model);throw Error("Article view closed")}
 const scene=new Scene();scene.background=new Color(0);scene.add(model);
 const screenCamera=new Camera(),lensCamera=new PerspectiveCamera();
 const x=new Vector3(),y=new Vector3(),target=new Vector3(0,0,0);
 function paint(canvas,pose,yaw,pitch){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const width=Math.min(900,Math.round(rect.width*Math.min(1.1,devicePixelRatio||1)));
  const height=Math.round(width*rect.height/rect.width),aspect=width/height;
  if(hidden.width!==width||hidden.height!==height)renderer.setSize(width,height,false);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const az=yaw*d2r,el=(5+pitch)*d2r;
  lensCamera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(40);
  lensCamera.lookAt(target);lensCamera.updateMatrixWorld();
  x.setFromMatrixColumn(lensCamera.matrixWorld,0);y.setFromMatrixColumn(lensCamera.matrixWorld,1);
  const u=model.material.uniforms;
  u.cameraX.value.copy(x).multiplyScalar(Math.cos(roll)).addScaledVector(y,Math.sin(roll));
  u.cameraY.value.copy(y).multiplyScalar(Math.cos(roll)).addScaledVector(x,-Math.sin(roll));
  u.cameraZ.value.setFromMatrixColumn(lensCamera.matrixWorld,2);
  toBlender(u.cameraX.value);toBlender(u.cameraY.value);toBlender(u.cameraZ.value);
  u.halfWidth.value=Math.max(7200/394,4050/394*aspect);u.halfHeight.value=u.halfWidth.value/aspect;
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,screenCamera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){disposeModel(model)}};
}

export async function createEditorialSaturn(signal,surface,read){
 const {hidden,gl,renderer}=surface;
 const model=await parseModel(await read("/research/the-milky-way-collection/model-assets/saturn",signal),{id:"saturn",structures:[{id:"saturn"}],viewProfile:{}});
 let globe=null;
 model.traverse(node=>{
  if(node.isMesh&&[node.material].flat().some(m=>m.name==="Saturn cloud bands and historical storm"))globe=node;
 });
 if(!globe||signal.aborted){disposeModel(model);throw Error("Saturn needs its released globe and rings")}
 const profile=withAstronomySpin("saturn");
 const scene=new Scene();scene.background=new Color(0);scene.add(model);
 const sun=new DirectionalLight(0xfff5e7,2.4);sun.position.fromArray(profile.naturalSunPosition);scene.add(sun);
 scene.add(new HemisphereLight(0xf5f0e8,0x5f5455,.68));
 const camera=new OrthographicCamera(-2,2,2,-2,.01,40);
 const home=new Spherical().setFromVector3(new Vector3(...profile.openingDirection).normalize().multiplyScalar(8));
 const origin=new Vector3();
 function aim(yaw,pitch){
  camera.position.setFromSphericalCoords(home.radius,home.phi-pitch*d2r,home.theta+yaw*d2r);
  camera.lookAt(origin);camera.updateMatrixWorld();
 }
 aim(0,0);
 model.updateWorldMatrix(true,true);
 const v=new Vector3();
 let maxX=0,maxY=0,ringRadius=0;
 model.traverse(node=>{
  if(!node.isMesh)return;
  const source=node.geometry.attributes.position;
  for(let i=0;i<source.count;i++){
   v.fromBufferAttribute(source,i).applyMatrix4(node.matrixWorld);
   if(node!==globe)ringRadius=Math.max(ringRadius,v.length());
   v.applyMatrix4(camera.matrixWorldInverse);
   maxX=Math.max(Math.abs(v.x),maxX);maxY=Math.max(Math.abs(v.y),maxY);
  }
  for(const material of [node.material].flat())
   applySaturnShadow(material,node===globe?{parent:globe}:node,{current:.76},profile.naturalSunPosition);
 });
 // Fit the small orbit range once to keep a fixed orthographic scale. Since
 // the rings are circular, their maximum projection only depends on the
 // camera's right/up vectors and the released ring system's plane normal.
 const normal=new Vector3(0,1,0).transformDirection(globe.parent.matrixWorld);
 let sweptX=0,sweptY=0;
 for(let yaw=-12;yaw<=12;yaw+=2)for(let pitch=-7;pitch<=7;pitch++){
  aim(yaw,pitch);
  const x=v.setFromMatrixColumn(camera.matrixWorld,0).dot(normal);
  const y=v.setFromMatrixColumn(camera.matrixWorld,1).dot(normal);
  sweptX=Math.max(sweptX,ringRadius*Math.sqrt(Math.max(0,1-x*x)));
  sweptY=Math.max(sweptY,ringRadius*Math.sqrt(Math.max(0,1-y*y)));
 }
 aim(0,0);
 function paint(canvas,pose,yaw,pitch,spin){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const width=Math.min(840,Math.round(rect.width*Math.min(1.1,devicePixelRatio||1)));
  const height=Math.round(width*rect.height/rect.width),aspect=width/height;
  if(hidden.width!==width||hidden.height!==height)renderer.setSize(width,height,false);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const halfWidth=Math.max(maxX/.91,maxY*aspect/.88,sweptX/.98,sweptY*aspect/.97);
  camera.left=-halfWidth;camera.right=halfWidth;camera.top=halfWidth/aspect;camera.bottom=-halfWidth/aspect;camera.updateProjectionMatrix();
  // The shipped parent already has 26.73° tilt. Turn only the cloud globe in
  // its own coordinates, not the ring system, light, or editorial camera.
  aim(yaw,pitch);
  globe.rotation.y=spin*d2r;
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,camera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){disposeModel(model)}};
}

export async function createEditorialCharon(signal,surface,read){
 const {hidden,gl,renderer}=surface;
 const model=await parseModel(await read("/research/the-milky-way-collection/model-assets/charon",signal),{id:"charon",structures:[{id:"charon"}],viewProfile:{}});
 if(signal.aborted){disposeModel(model);throw Error("Article view closed")}
 const scene=new Scene();scene.background=new Color(0);scene.add(model);
 const globe=model.children[0];
 // Use Charon v01r4's released opening direction, screen up, field and sun.
 // Its authored positive Y is the stable north pole; turn on that axis only.
 const camera=new PerspectiveCamera(16,1,.02,85);
 camera.up.set(.5495669841766357,.8188326358795166,.16579872369766235);
 const distance=4.381875/(2*Math.tan(8*d2r));
 const home=new Spherical().setFromVector3(new Vector3(-.794819712638855,.5735764503479004,-.19817082583904266).normalize().multiplyScalar(distance));
 const center=new Vector3(), sun=new DirectionalLight(0xfff5ed,2.8);
 sun.position.set(-.5435018539428711,.6691305637359619,-.5068235993385315);
 scene.add(sun,new HemisphereLight(0xf3f2ff,0x63596a,.62));
 function paint(canvas,pose,yaw,pitch,spin){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const width=Math.min(1000,Math.round(rect.width*Math.min(1.1,devicePixelRatio||1)));
  const height=Math.round(width*rect.height/rect.width),aspect=width/height;
  if(hidden.width!==width||hidden.height!==height)renderer.setSize(width,height,false);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.setFromSphericalCoords(home.radius*Math.max(1,1/aspect),home.phi-pitch*d2r,home.theta+yaw*d2r);
  camera.lookAt(center);
  globe.rotation.y=spin*d2r;
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,camera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){disposeModel(model)}};
}

const earthPrefix="/research/the-milky-way-collection/model-assets/earth/";
const earthAssets={
 cities:{local:earthPrefix+"cities",bytes:85844,sha:"34915d8764dcf444d2764efb289df127b716bca8f5b69278fbdbf694e3166bac",type:"image/png"},
 clouds:{local:earthPrefix+"clouds",bytes:829367,sha:"daddaad84d7a33bbbc86cdda3f591099f57cee8607b7bcf3b67eb7e4f7a1c793",type:"image/jpeg"}
};
export async function createEditorialEarth(signal,surface,read){
 const {hidden,gl,renderer}=surface;
 let ready,fail;
 const allTextures=new Promise((resolve,reject)=>{ready=resolve;fail=reject});
 const maps=loadEarthLayers(earthAssets,()=>{
  if(maps.cities.available.value&&maps.clouds.available.value)ready();
 },{readBytes:read,onError:fail});
 let cancelled=false;
 const cancel=()=>{cancelled=true;fail(Error("Article view closed"));};
 signal.addEventListener("abort",cancel,{once:true});
 let model;
 try{
  const result=await Promise.all([
   read(earthPrefix+"globe",signal).then(async bytes=>{
    if(signal.aborted||cancelled)throw Error("Article view closed");
    model=await parseModel(bytes,{id:"earth",structures:[{id:"earth"}],viewProfile:{}});
    if(signal.aborted||cancelled){disposeModel(model);model=null;throw Error("Article view closed")}
    return model;
   }),
   allTextures
  ]); model=result[0];
 }catch(error){cancelled=true;maps.dispose();if(model)disposeModel(model);throw error}
 finally{signal.removeEventListener("abort",cancel)}
 const scene=new Scene();scene.background=new Color(0);
 const tilted=new Group(), spin=new Group(), earthAxis=-23.44*d2r;
 tilted.rotation.z=earthAxis;tilted.add(spin);spin.add(model);scene.add(tilted);
 // The Sun remains fixed in inertial scene coordinates, not attached to the
 // rotating Earth or editorial camera. The shader converts it to mesh space.
 const sunVector=new Vector3(...earthSunPosition).applyAxisAngle(new Vector3(0,0,1),earthAxis);
 const sun=new DirectionalLight(0xfff7e8,3.2);sun.position.copy(sunVector);scene.add(sun);
 scene.add(new HemisphereLight(0x445065,0x252834,.055));
 model.traverse(node=>{
  if(!node.isMesh)return;
  for(const material of [node.material].flat())applyEarthLighting(material,node,maps,{current:1},sunVector.toArray());
 });
 const stars=new Float32Array(1250*3);
 let seed=97153;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<stars.length;i+=3){
  const y=rand()*2-1,a=rand()*Math.PI*2,r=Math.sqrt(1-y*y)*72;
  stars[i]=r*Math.cos(a);stars[i+1]=y*72;stars[i+2]=r*Math.sin(a);
 }
 const starGeometry=new BufferGeometry();starGeometry.setAttribute("position",new BufferAttribute(stars,3));
 const starMaterial=new PointsMaterial({color:0x434650,size:.72,sizeAttenuation:false,toneMapped:false,depthWrite:false});
 const sky=new Points(starGeometry,starMaterial);sky.renderOrder=-2;scene.add(sky);
 const camera=new PerspectiveCamera(36,1,.05,250),target=new Vector3(0,0,0);
 function paint(canvas,pose,yaw,pitch,rotation){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const width=Math.min(1000,Math.round(rect.width*Math.min(1.15,devicePixelRatio||1)));
  const height=Math.round(width*rect.height/rect.width),aspect=width/height;
  if(hidden.width!==width||hidden.height!==height)renderer.setSize(width,height,false);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.fromArray(earthDirection(16+pitch,-23+yaw)).multiplyScalar(7.55*Math.max(1,1/aspect));
  camera.lookAt(target);
  spin.rotation.y=rotation*d2r;
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,camera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){maps.dispose();disposeModel(model);starGeometry.dispose();starMaterial.dispose()}};
}


// Body tracks spin on the exact authored local axis. The released GLBs already
// include Jupiter's 3.13° tilt and Uranus's equator/ring-plane orientation.
const deckPlanets={
 uranus:{opening:[0,-12.271822929382324,6.738126754760742],
  up:[.5591928958892822,.3990114629268646,.7267002463340759],
  light:[-.5438617467880249,-.4965094327926636,.6765298843383789],
  mesh:/Uranus.*1-bar/,tint:0xe3f3ff,fill:0x6f7389,power:2.6,ambient:.72},
 jupiter:{opening:[6,.54,0],up:[0,1,0],light:[.68,.44,-.51],
  mesh:/Jupiter.*oblate/,tint:0xfff4e8,fill:0x726e76,power:2.65,ambient:.74},
};
export async function createEditorialDeckPlanet(signal,surface,id,read){
 const settings=deckPlanets[id];
 if(!settings)throw Error("Model not part of this article");
 const {hidden,gl,renderer}=surface;
 const model=await parseModel(await read("/research/the-milky-way-collection/model-assets/"+id,signal),{id,structures:[{id}],viewProfile:{}});
 let globe;
 model.traverse(node=>{if(node.isMesh&&settings.mesh.test(node.name))globe=node});
 if(!globe||signal.aborted){disposeModel(model);throw Error(id+" released globe missing or view closed")}
 const scene=new Scene();
 scene.background=new Color(0);scene.add(model);
 const sun=new DirectionalLight(settings.tint,settings.power);sun.position.fromArray(settings.light);scene.add(sun);
 scene.add(new HemisphereLight(settings.tint,settings.fill,settings.ambient));
 const camera=new OrthographicCamera(-2,2,2,-2,.02,40);
 camera.up.fromArray(settings.up);
 const home=new Spherical().setFromVector3(new Vector3(...settings.opening).normalize().multiplyScalar(10));
 const origin=new Vector3(),yAxis=new Vector3(0,1,0),base=globe.quaternion.clone(),phase=new Quaternion();
 function aim(yaw,pitch){
  camera.position.setFromSphericalCoords(home.radius,home.phi-pitch*d2r,home.theta+yaw*d2r);
  camera.lookAt(origin);camera.updateMatrixWorld();
 }
 aim(0,0);
 // Fit an envelope once, using the measured ring plane, so dragging or
 // orbiting cannot crop the rings or change the perceived zoom.
 model.updateWorldMatrix(true,true);
 const v=new Vector3(),normal=yAxis.clone().transformDirection(globe.parent.matrixWorld);
 let visibleRingRadius=0,diffuseRadius=0,sweptX=0,sweptY=0,body=0;
 model.traverse(node=>{
  if(!node.isMesh)return;
  const src=node.geometry.attributes.position;
  for(let i=0;i<src.count;i++){
   const len=v.fromBufferAttribute(src,i).applyMatrix4(node.matrixWorld).length();
   if(node===globe)body=Math.max(body,len);
   else if(/dust/i.test(node.name))diffuseRadius=Math.max(diffuseRadius,len);
   else visibleRingRadius=Math.max(visibleRingRadius,len);
  }
 });
 // Frame the bright, narrow ring family plus extra room for diffuse dust.
 // The distant transparent halo stays in the real model but does not set the
 // composition of the visible globe and main rings.
 const ringRadius=visibleRingRadius+Math.max(0,diffuseRadius-visibleRingRadius)*.38;
 for(let yaw=-12;yaw<=12;yaw+=3)for(let pitch=-7;pitch<=7;pitch++){
  aim(yaw,pitch);
  const x=v.setFromMatrixColumn(camera.matrixWorld,0).dot(normal),y=v.setFromMatrixColumn(camera.matrixWorld,1).dot(normal);
  sweptX=Math.max(sweptX,ringRadius*Math.sqrt(Math.max(0,1-x*x)));
  sweptY=Math.max(sweptY,ringRadius*Math.sqrt(Math.max(0,1-y*y)));
 }
 function paint(canvas,pose,yaw,pitch,spin){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const width=Math.min(900,Math.round(rect.width*Math.min(1.1,devicePixelRatio||1)));
  const height=Math.round(width*rect.height/rect.width),aspect=width/height;
  if(hidden.width!==width||hidden.height!==height)renderer.setSize(width,height,false);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const lens=Math.max(body/.84,body*aspect/.72,sweptX/.88,sweptY*aspect/.88);
  camera.left=-lens;camera.right=lens;camera.top=lens/aspect;camera.bottom=-lens/aspect;camera.updateProjectionMatrix();
  aim(yaw,pitch);
  // The globe rotates in its own frame; rings, parent tilt and Sun do not move.
  globe.quaternion.copy(base).multiply(phase.setFromAxisAngle(yAxis,spin*d2r));
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,camera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){disposeModel(model)}};
}

export async function createEditorialCometNucleus(signal,surface,read){
 const {hidden,gl,renderer}=surface;
 const model=await parseModel(await read("/research/the-milky-way-collection/model-assets/comet-nucleus",signal),{id:"active-comet",viewProfile:{activeComet:true}});
 if(signal.aborted){disposeModel(model);throw Error("Article view closed")}
 const box=new Box3().setFromObject(model),center=box.getCenter(new Vector3()),extent=box.getSize(new Vector3());
 const pivot=new Group(),scene=new Scene(),home=new Spherical().setFromVector3(new Vector3(8.5,2.4,4.7).normalize().multiplyScalar(22));
 model.position.sub(center);pivot.add(model);scene.add(pivot);scene.background=new Color(0);
 const key=new DirectionalLight(0xfff6e9,3.4);key.position.set(-7,5,7);
 const fill=new DirectionalLight(0xb7ceeb,1);fill.position.set(7,1,3);
 scene.add(key,fill,new HemisphereLight(0xc9d2e4,0x50453c,1.38));
 const camera=new OrthographicCamera(-10,10,6,-6,.02,70),origin=new Vector3();
 // The published mesh is itself the entire nucleus. No volume, tails, glow,
 // or other synthetic geometry is loaded into this mode.
 function paint(canvas,pose,yaw,pitch,spin){
  if(gl.isContextLost())throw Error("3D graphics unavailable");
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return false;
  const w=Math.min(900,Math.round(rect.width*Math.min(1.1,devicePixelRatio||1)));
  const h=Math.round(w*rect.height/rect.width),aspect=w/h;
  if(hidden.width!==w||hidden.height!==h)renderer.setSize(w,h,false);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const halfH=Math.max(extent.y*.73,Math.hypot(extent.x,extent.z)*.68/aspect);
  camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();
  camera.position.setFromSphericalCoords(home.radius,home.phi-pitch*d2r,home.theta+yaw*d2r);
  camera.lookAt(origin);pivot.rotation.y=spin*d2r;
  renderer.toneMapping=AgXToneMapping;renderer.render(scene,camera);
  canvas.getContext("2d",{alpha:false}).drawImage(hidden,0,0);
  return true;
 }
 return {paint,dispose(){disposeModel(model)}};
}

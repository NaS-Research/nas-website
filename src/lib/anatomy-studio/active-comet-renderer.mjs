// Exact v04 renderer transferred from the approved interactive preview.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {ACTIVE_COMET_VOLUME,ACTIVE_COMET_VOLUME_HD} from './active-comet-delivery.mjs';

export function chooseActiveCometPixelRatio(width,height,devicePixelRatio,maxTextureSize) {
 const viewportWidth=Math.max(1,width),viewportHeight=Math.max(1,height);
 const nativeDpr=Math.max(1,Math.min(Number(devicePixelRatio)||1,2));
 const maxPixels=viewportWidth<620?1_800_000:5_000_000;
 const areaLimit=Math.sqrt(maxPixels/(viewportWidth*viewportHeight));
 const textureLimit=(Number(maxTextureSize)||4096)/Math.max(viewportWidth,viewportHeight);
 return Math.min(nativeDpr,areaLimit,textureLimit);
}

async function readCometVolume(record,signal) {
 const response=await fetch(record.url,{signal,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error('The volume is unavailable.');
 if(Number(response.headers.get('content-length'))!==record.bytes)throw Error('Unexpected volume byte length.');
 const bytes=await response.arrayBuffer();
 if(bytes.byteLength!==record.bytes)throw Error('Incomplete volume bytes.');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 signal.throwIfAborted();
 if(digest!==record.sha)throw Error('Volume bytes do not match the reviewed illustration.');
 return new Uint8Array(bytes);
}

export function mountActiveComet(host,rock,{onView,onStatus,onContextLost}) {
 let mode='telescope',tex=null,edition=null,needs=true,frame=0,closed=false,rotating=false,motionSpeed,held=false,prev=0;
 const abort=new AbortController();
const scene=new T.Scene(), sky=new T.Color('#080a13');scene.background=sky;
const camera=new T.OrthographicCamera(-17,17,9,-9,.05,190);
const V=(x,y,z)=> new T.Vector3(x,y,z);
const a=V(.868,.46,-.172).normalize(), f=V(0,1,0).addScaledVector(a,-a.y).normalize(), d=new T.Vector3().crossVectors(a,f).normalize();
const toTail=new T.Matrix3().set(a.x,a.y,a.z,f.x,f.y,f.z,d.x,d.y,d.z);

 const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'default'});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.25;
 const canvas=renderer.domElement;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Interactive 3D comet. Arrow keys orbit; plus or minus zooms.');
 host.appendChild(canvas);
 const contextLost=event=>{event.preventDefault();onContextLost();};
 canvas.addEventListener('webglcontextlost',contextLost);
const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=false;controls.rotateSpeed=.75;controls.zoomSpeed=.75;
controls.minPolarAngle=.02;controls.maxPolarAngle=Math.PI-.02;controls.addEventListener('change',()=>{needs=true;requestFrame();});
function L(rgb,intensity,pos){const l=new T.DirectionalLight(rgb,intensity);l.position.copy(pos);scene.add(l)}
L(0xfff6e9,3.4,V(-7,5,7));L(0xb7ceeb,1.0,V(7,1,3));scene.add(new T.HemisphereLight(0xc9d2e4,0x50453c,1.38));
let seed=4020127;const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const pts=[], colors=[], size=[];
for(let i=0;i<54000;i++){
 const h=rnd()*2-1, theta=rnd()*Math.PI*2, xy=Math.sqrt(1-h*h);
 pts.push(Math.cos(theta)*xy*89,h*89,Math.sin(theta)*xy*89);
 const b=.3+rnd()**7*.58;
 colors.push(b*.77,b*.82,b);
 size.push(.61+rnd()**11*1.12);
}
const gStar=new T.BufferGeometry();
gStar.setAttribute('position',new T.Float32BufferAttribute(pts,3));gStar.setAttribute('rgb',new T.Float32BufferAttribute(colors,3));gStar.setAttribute('ps',new T.Float32BufferAttribute(size,1));
const stars=new T.Points(gStar,new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'attribute vec3 rgb;attribute float ps;varying vec3 c;void main(){c=rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=ps;}',
 fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,(1.-smoothstep(.13,.51,r))*.82);}'})); stars.renderOrder=1;scene.add(stars);
const overlay=new T.Scene(), ndc=new T.Camera(), q=new T.PlaneGeometry(2,2);
const u={tex:{value:null},eye:{value:V(0,0,0)},dir:{value:V(0,0,0)},right:{value:V(0,0,0)},up:{value:V(0,0,0)},aspect:{value:1},
 mn:{value:V(-3,-19,-11)},mx:{value:V(39,9,11)},bm:{value:toTail},stepMax:{value:52},hd:{value:false}};
const vm=new T.ShaderMaterial({glslVersion:T.GLSL3, uniforms:u,transparent:true,depthWrite:false,depthTest:false, blending:T.AdditiveBlending,
 vertexShader:'out vec2 vuv;void main(){vuv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
 fragmentShader:`precision highp sampler3D;in vec2 vuv;out vec4 color;uniform sampler3D tex;uniform vec3 eye,dir,right,up,mn,mx;uniform mat3 bm;uniform int stepMax;uniform bool hd;
 void main(){
 vec3 ro=bm*(eye+(vuv.x-.5)*right+(vuv.y-.5)*up);
 vec3 rd=bm*dir;
 vec3 invr=1./(sign(rd)*max(abs(rd),vec3(.00005))+vec3(equal(rd,vec3(0.)))*.00005);
 vec3 ta=(mn-ro)*invr,tb=(mx-ro)*invr;
 vec3 tlo=min(ta,tb),thi=max(ta,tb);
 float s=max(0.,max(tlo.x,max(tlo.y,tlo.z))),e=min(thi.x,min(thi.y,thi.z));
 if(s>=e){discard;}
 vec3 acc=vec3(0.);vec3 adr=1./(mx-mn);vec3 sp=(ro+s*rd-mn)*adr; float delta=(e-s)/float(stepMax);
 // Extra fixed samples around the compact condensation keep the head smooth even when the fan turns in depth.
 for(int i=0;i<120;i++){if(i>=stepMax)break;vec3 v=texture(tex,sp+rd*adr*(float(i)+.5)*delta).rgb;acc+=v*v*delta;}
 float nearT=clamp(-dot(ro,rd),s,e);vec3 clos=ro+rd*nearT;float r2=dot(clos,clos);
 float intense=hd?3.0*exp(-r2*16.)+.75*exp(-r2*4.0)+.098*exp(-r2*.89):2.55*exp(-r2*20.)+.74*exp(-r2*4.5);
 vec3 lin=max(acc.r*.42,intense)*vec3(1.,.986,.93)
  + acc.g*(hd?2.60*vec3(1.,.81,.54):1.95*vec3(1.,.78,.48))
  + acc.b*(hd?1.63*vec3(.039,.21,1.):1.35*vec3(.045,.20,1.));
 vec3 film=pow(1.-exp(-lin*1.67),vec3(hd?.63:.53));
 color=vec4(min(film*.92,vec3(.965)),1.);
 }`});
const layer=new T.Mesh(q,vm);layer.frustumCulled=false;overlay.add(layer);
function frameDimensions(){const a=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);
 const width=(mode==='telescope'?40:Math.max(8.9,8.4*a)),height=width/a;
 camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
 camera.updateProjectionMatrix();
 u.stepMax.value=edition==='hd-v05'?(host.clientWidth<700?60:100):(host.clientWidth<700?44:56);
}
let opening;
function aim(which,angled=false){
 mode=which;controls.target.copy(which==='telescope'?V(10,2.75,0):V(0,0,0));
 if(which==='telescope'){camera.position.copy(controls.target).add(angled?V(-31,35,50):V(0,0,65));camera.zoom=1;controls.minZoom=.74;controls.maxZoom=2.5;}
 else{camera.position.copy(controls.target).add(angled?V(.25,6.65,7):V(8.5,2.4,4.7));camera.zoom=1;controls.minZoom=.72;controls.maxZoom=2.7;}
 frameDimensions();opening=camera.position.clone().sub(controls.target).toArray();
 controls.update();camera.updateMatrixWorld();needs=true;
}
 rock.traverse(o=>{if(!o.isMesh)return;const mat=o.material;mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vRegolith;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRegolith=position;');
 shader.fragmentShader=`varying vec3 vRegolith;
 float crHash(vec3 p){p=fract(p*.3183099+.1737);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float crNoise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(crHash(i),crHash(i+vec3(1,0,0)),f.x),mix(crHash(i+vec3(0,1,0)),crHash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(crHash(i+vec3(0,0,1)),crHash(i+vec3(1,0,1)),f.x),mix(crHash(i+vec3(0,1,1)),crHash(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 P=vRegolith;
 float grain=crNoise(P*22.3)*.75 + crNoise(P*47.4+15.2)*.25;
 float creases=crNoise(P*5.7+vec3(5.1,1.9,9.4));
 float hh=.017*grain+.053*pow(abs(creases-.5)*2.,2.9);
 vec3 dpdx=dFdx(vViewPosition),dpdy=dFdy(vViewPosition);
 vec3 rx=cross(dpdy,normal),ry=cross(normal,dpdx);
 float det=dot(dpdx,rx);
 normal=normalize(abs(det)*normal-sign(det)*(dFdx(hh)*rx+dFdy(hh)*ry));
 diffuseColor.rgb*=1.04 + grain*.25 - .31*pow(abs(creases-.5)*2.,3.);
 `);};mat.needsUpdate=true;});

 scene.add(rock);
 const draw=(ms)=>{
  frame=0;
  if(closed)return;
  if(rotating||held) {
   if(prev&&ms-prev<32){requestFrame();return;}
   const elapsed=Math.min((ms-(prev||ms))/1000,.06);
   prev=ms;
   orbit(.19*elapsed*(motionSpeed?.(camera,controls,opening,elapsed)??1),0);
  } else prev=0;
  if(needs && host.clientWidth && host.clientHeight) {
   needs=false;
   const telescope=mode==='telescope';
   rock.scale.setScalar(telescope?.061:1);
   renderer.autoClear=true;renderer.render(scene,camera);
   if(telescope&&tex) {
    camera.getWorldPosition(u.eye.value);camera.getWorldDirection(u.dir.value);
    u.right.value.setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar((camera.right-camera.left)/camera.zoom);
    u.up.value.setFromMatrixColumn(camera.matrixWorld,1).multiplyScalar((camera.top-camera.bottom)/camera.zoom);
    renderer.autoClear=false;renderer.render(overlay,ndc);renderer.autoClear=true;
   }
   onView({mode,zoom:camera.zoom,camera:camera.position.toArray(),target:controls.target.toArray(),volume:telescope&&Boolean(tex),volumeEdition:telescope?edition:null});
  }
  if(rotating||held)requestFrame();
 };
 function requestFrame(){if(!closed&&!frame)frame=requestAnimationFrame(draw);}
 function orbit(theta,phi){
  const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  s.theta+=theta;s.phi+=phi;s.makeSafe();
  camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(s));
  controls.update();needs=true;requestFrame();
 }
 function zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();needs=true;requestFrame();}
 function command(type){
  if(type==='left')orbit(-.17,0);if(type==='right')orbit(.17,0);
  if(type==='up')orbit(0,-.12);if(type==='down')orbit(0,.12);
  if(type==='in')zoom(1.22);if(type==='out')zoom(1/1.22);
  if(type==='reset'){aim(mode);requestFrame();}
 }
 const key=ev=>{
  const keyCommand={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset'}[ev.key];
  if(!keyCommand||ev.metaKey||ev.altKey||ev.ctrlKey)return;
  ev.preventDefault();command(keyCommand);
 };
 canvas.addEventListener('keydown',key);
 const observer=new ResizeObserver(()=>{
  if(!host.clientWidth||!host.clientHeight)return;
  const width=host.clientWidth,height=host.clientHeight;
  // Pay for the display's actual density, bounded by GPU texture size and
  // raster area. Full-screen multi-megapixel volume rendering stays bounded.
  const dpr=chooseActiveCometPixelRatio(width,height,window.devicePixelRatio,renderer.capabilities.maxTextureSize);
  renderer.setPixelRatio(dpr);
  renderer.setSize(width,height,false);
  host.dataset.renderPixels=renderer.domElement.width+'×'+renderer.domElement.height;
  frameDimensions();needs=true;requestFrame();
 });
 observer.observe(host);
 aim(mode);
 const gl=renderer.getContext();
 const runtimeAllowsHD=gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)>=336;
 const connection=navigator.connection;
 const preferHD=runtimeAllowsHD&&!connection?.saveData&&!/^(?:slow-)?2g$/.test(connection?.effectiveType??'');
 const low=()=>readCometVolume(ACTIVE_COMET_VOLUME,abort.signal).then(rgb=>({rgb,edition:'v04',size:[240,128,96]}));
 const load=preferHD?readCometVolume(ACTIVE_COMET_VOLUME_HD,AbortSignal.any([abort.signal,AbortSignal.timeout(20000)]))
  .then(rgb=>({rgb,edition:'hd-v05',size:[336,204,128]}))
  .catch(()=>{abort.signal.throwIfAborted();return low();}):low();
 load.then(({rgb,edition:loadedEdition,size})=>{
  if(closed)return;
  const rgba=new Uint8Array(size[0]*size[1]*size[2]*4);
  for(let p=0,k=0;p<rgb.length;p+=3,k+=4){rgba[k]=rgb[p];rgba[k+1]=rgb[p+1];rgba[k+2]=rgb[p+2];rgba[k+3]=255;}
  tex=new T.Data3DTexture(rgba,...size);
  tex.format=T.RGBAFormat;tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;u.tex.value=tex;
  edition=loadedEdition;u.hd.value=edition==='hd-v05';frameDimensions();
  needs=true;onStatus('ready');requestFrame();
 }).catch(()=>{
  if(closed)return;
  onStatus('volume-unavailable');
 });
 requestFrame();
 return {
  setMode(which){if(mode!==which){aim(which);requestFrame();}},
  command,
  motion(auto,hold,speed){motionSpeed=speed;rotating=auto;held=hold;prev=0;if(auto||hold)requestFrame();},
  dispose(){
   closed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();controls.dispose();
   canvas.removeEventListener('keydown',key);canvas.removeEventListener('webglcontextlost',contextLost);
   scene.remove(rock);
   // The shared Studio loader alone disposes the approved glTF and its materials.
   rock.scale.setScalar(1);
   tex?.dispose();gStar.dispose();stars.material.dispose();q.dispose();vm.dispose();
   renderer.dispose();canvas.remove();
  },
 };
}

import {Quaternion,TextureLoader,Vector3} from 'three';

export function earthDirection(latitude,longitude){
 const rad=Math.PI/180, p=latitude*rad, m=longitude*rad;
 return [Math.cos(p)*Math.cos(m),Math.sin(p),-Math.cos(p)*Math.sin(m)];
}
export const earthSunPosition=Object.freeze(earthDirection(19,-109).map(x=>x*6));

// Scalar maps use the same UV orientation as the delivered GLB, not sRGB.
export function loadEarthLayers(urls,onLoad,{readBytes,onError}={}){
 const loader=new TextureLoader();
 const abort=new AbortController();
 let alive=true;
 const layers=Object.fromEntries(['cities','clouds'].map(layer=>{
  const available={value:false};
  const texture={value:null};
  const asset=urls?.[layer];
  if(asset) void (async()=>{
   const local=['127.0.0.1','localhost','[::1]'].includes(window.location.hostname);
   const fromCdn=!local||new URLSearchParams(window.location.search).get('assetDelivery')==='cdn-rollout';
   const bytes=readBytes ? await readBytes(asset.local,abort.signal) : await (async()=>{
    const response=await fetch(fromCdn?asset.url:asset.local,{signal:abort.signal,credentials:'omit',redirect:'error'});
    if(!response.ok) throw Error('An Earth map could not be loaded.');
    return response.arrayBuffer();
   })();
   if(bytes.byteLength!==asset.bytes)throw Error('Earth map byte check failed.');
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
   if(!alive)return;
   if(digest!==asset.sha)throw Error('Earth map checksum failed.');
   const objectURL=URL.createObjectURL(new Blob([bytes],{type:asset.type}));
   try {
    const map=await loader.loadAsync(objectURL);
    if(!alive){map.dispose();return;}
    map.flipY=false;
    map.needsUpdate=true;
    texture.value=map;
    available.value=true;
    onLoad();
   }finally{URL.revokeObjectURL(objectURL);}
  })().catch(error=>{if(alive)onError?.(error);});
  return [layer,{available,texture}];
 }));
 return {...layers,dispose(){alive=false;abort.abort();Object.values(layers).forEach(({texture})=>texture.value?.dispose());}};
}

export function applyEarthLighting(material,node,maps,sunlightBlend,sunPosition=earthSunPosition){
 const earthSunDirection=new Vector3(...sunPosition).normalize();
 const cloud=material.name==='EarthCloudPlaceholder';
 if(!cloud&&material.name!=='EarthSurfaceDay')return;
 const mask=cloud?maps.clouds:maps.cities;
 const inverse=new Quaternion();
 const localSun={value:earthSunDirection.clone()}, strength={value:sunlightBlend.current};
 if(cloud){
  material.transparent=true;
  material.alphaTest=0;
  material.opacity=1;
  material.depthWrite=false;
  material.color.set('#f1f3f6');
  material.roughness=1;
  material.metalness=0;
 }
 material.onBeforeRender=()=>{
  node.getWorldQuaternion(inverse).invert();
  localSun.value.copy(earthSunDirection).applyQuaternion(inverse);
  strength.value=sunlightBlend.current;
 };
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{earthLocalSun:localSun,earthNatural:strength,earthMask:mask.texture,earthHasMask:mask.available});
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   varying vec2 earthMapUV;
   varying vec3 earthModelNormal;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   earthMapUV=uv;
   earthModelNormal=normal;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec2 earthMapUV;
   varying vec3 earthModelNormal;
   uniform vec3 earthLocalSun;
   uniform float earthNatural;
   uniform bool earthHasMask;
   uniform sampler2D earthMask;
   float earthNight(){
    return 1.0-smoothstep(-0.23,-0.025,dot(normalize(earthModelNormal),normalize(earthLocalSun)));
   }`);
  if(cloud){
   shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
    diffuseColor.a*=earthHasMask?texture2D(earthMask,earthMapUV).r*0.88*(1.0-0.48*earthNight()*earthNatural):0.0;`);
  }else{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(earthHasMask&&earthNatural>0.0){
     float city=texture2D(earthMask,earthMapUV).r*earthNight()*earthNatural;
     totalEmissiveRadiance+=vec3(1.0,0.53,0.23)*city*1.24;
    }`);
  }
 };
 material.customProgramCacheKey=()=>cloud?'nas-earth-clouds-v1':'nas-earth-cities-v1';
 material.needsUpdate=true;
}

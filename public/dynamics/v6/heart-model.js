import {MeshoptDecoder} from './decode.js'
import * as T from './three.module.min.js'

// Public compact derivative of the approved internal-heart-cutaway only.
// The model has no conduction or motion channels. Keep physiology in the diagram.
const url='https://d2jscton1nmbq9.cloudfront.net/models/internal-heart-cutaway/707c4f6d2ec437dad61dcf55e5a055c43f9d40e2442f60c145f9e6e548cd9cca/web.glb'
const checksum='707c4f6d2ec437dad61dcf55e5a055c43f9d40e2442f60c145f9e6e548cd9cca'
async function load(){
 const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(16000)})
 if(!response.ok)throw Error('Cutaway unavailable')
 const raw=await response.arrayBuffer()
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',raw))
 if(raw.byteLength!==5122124||Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==checksum)throw Error('Unexpected heart version')
 const len=new DataView(raw).getUint32(12,true),start=len+28
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)))
 const prim=gltf.meshes[0].primitives[0],m=gltf.materials[prim.material],pbr=m.pbrMetallicRoughness
 await MeshoptDecoder.ready
 function decode(id,type){
  const ext=gltf.bufferViews[gltf.accessors[id].bufferView].extensions.EXT_meshopt_compression
  const decoded=new Uint8Array(ext.count*ext.byteStride)
  MeshoptDecoder.decodeGltfBuffer(decoded,ext.count,ext.byteStride,new Uint8Array(raw,start+ext.byteOffset,ext.byteLength),ext.mode,ext.filter)
  return new type(decoded.buffer)
 }
 const geo=new T.BufferGeometry()
 for(const [attr,key,size] of [['position','POSITION',3],['normal','NORMAL',3],['uv','TEXCOORD_0',2]])
  geo.setAttribute(attr,new T.BufferAttribute(decode(prim.attributes[key],Float32Array),size))
 geo.setIndex(new T.BufferAttribute(decode(prim.indices,Uint32Array),1))
 geo.center()
 async function map(info,color=false){
  const img=gltf.images[gltf.textures[info.index].source],v=gltf.bufferViews[img.bufferView]
  const bitmap=await createImageBitmap(new Blob([new Uint8Array(raw,start+v.byteOffset,v.byteLength)],{type:img.mimeType}),{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'})
  const tex=new T.Texture(bitmap)
  tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
  tex.needsUpdate=true
  return tex
 }
 const [base,normalMap,roughnessMap]=await Promise.all([map(pbr.baseColorTexture,true),map(m.normalTexture),map(pbr.metallicRoughnessTexture)])
 return new T.Mesh(geo,new T.MeshPhysicalMaterial({map:base,normalMap,normalScale:new T.Vector2(m.normalTexture.scale,m.normalTexture.scale),roughnessMap,roughness:pbr.roughnessFactor,metalness:0,clearcoat:.2,clearcoatRoughness:.32,specularIntensity:.8,ior:1.38}))
}
export async function heartView(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL unavailable')
 const mesh=await load()
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 cam.position.z=4
 renderer.setClearColor(0x000000,0)
 world.add(mesh,new T.HemisphereLight(0xfff2ec,0xa6a6b7,1.21))
 for(const [rgb,power,x,y,z] of [[0xffeee4,2.2,-4,6,4],[0xd2deff,1.04,4,1,3],[0xffdcc1,2.6,1,5,-3]]){
  const light=new T.DirectionalLight(rgb,power);light.position.set(x,y,z);world.add(light)
 }
 return {draw(w,h,dpr,yaw,pitch){
   if(!w||!h)return
   const W=Math.round(w*dpr),H=Math.round(h*dpr)
   if(W!==canvas.width||H!==canvas.height)renderer.setSize(W,H,false)
   const s=Math.min(w*1.17,h*.91)
   Object.assign(cam,{left:-w/(2*s),right:w/(2*s),top:h/(2*s),bottom:-h/(2*s)})
   cam.updateProjectionMatrix()
   mesh.rotation.set(pitch,yaw,0,'XYZ')
   renderer.render(world,cam)
 }}
}

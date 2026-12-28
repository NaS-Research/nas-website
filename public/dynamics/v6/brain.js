import { MeshoptDecoder } from './decode.js'
import * as T from './three.module.min.js'

// MRI-derived surfaces by Anderson Winkler. Adaptation and attribution in Sources and GLB metadata.
export async function readMesh({file,sha256}) {
  const response=await fetch(new URL(file,import.meta.url),{credentials:'omit'})
  if(!response.ok)throw Error('Anatomy unavailable')
  const raw=await response.arrayBuffer()
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',raw))
  if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==sha256)throw Error('Anatomy checksum')
  const len=new DataView(raw).getUint32(12,true)
  const spec=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)))
  function data(index,Type) {
    const ext=spec.bufferViews[spec.accessors[index].bufferView].extensions.EXT_meshopt_compression
    const a=new Uint8Array(ext.count*ext.byteStride)
    MeshoptDecoder.decodeGltfBuffer(a,ext.count,ext.byteStride,new Uint8Array(raw,len+28+(ext.byteOffset||0),ext.byteLength),ext.mode,ext.filter)
    return new Type(a.buffer)
  }
  const parts=spec.meshes.map(({primitives:[prim],name})=>({
    name,pos:data(prim.attributes.POSITION,Int16Array),norm:data(prim.attributes.NORMAL,Int8Array),
    shade:data(prim.attributes._SHADING,Uint8Array),face:data(prim.indices,Uint32Array)
  }))
  // Same MRI and coordinate transform. Keep the original GLB byte-identical.
  const extra=await fetch(new URL('accumbens.bin',import.meta.url),{credentials:'omit'})
  if(!extra.ok)throw Error('Accumbens unavailable')
  const data5=await extra.arrayBuffer()
  const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',data5))
  if(data5.byteLength!==16056||Array.from(sum,x=>x.toString(16).padStart(2,'0')).join('')!=='f67ddec4545b1c8c9c0cd7dc0a8f296f27120b335f5cdcbe35a2d82542abc06b')throw Error('Accumbens checksum')
  const pos=new Int16Array(670*4),norm=new Int8Array(670*4),shade=new Uint8Array(670*4)
  for(let i=0;i<670;i++){
    pos.set(new Int16Array(data5,i*12,3),i*4)
    norm.set(new Int8Array(data5,i*12+8,3),i*4)
    shade.set([245,0,7,255],i*4)
  }
  const face=Uint32Array.from(new Uint16Array(data5,670*12))
  parts.push({name:'Left-Accumbens-area',pos,norm,shade,face})
  return parts
}
// The external GLB stays at the existing NaS web origin. Only its reviewed bytes are accepted.
export async function readExterior(ref) {
  const response=await fetch(ref.url,{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)})
  if(!response.ok)throw Error('Surface unavailable')
  const raw=await response.arrayBuffer()
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',raw))
  if(raw.byteLength!==ref.bytes||Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')!==ref.sha256)throw Error('External surface identity')
  const len=new DataView(raw).getUint32(12,true)
  const spec=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)))
  const primitive=spec.meshes[0].primitives[0],material=spec.materials[primitive.material]
  const pbr=material.pbrMetallicRoughness
  const data=(idx,Type)=>{
    const e=spec.bufferViews[spec.accessors[idx].bufferView].extensions.EXT_meshopt_compression
    const a=new Uint8Array(e.count*e.byteStride)
    MeshoptDecoder.decodeGltfBuffer(a,e.count,e.byteStride,new Uint8Array(raw,len+28+(e.byteOffset||0),e.byteLength),e.mode,e.filter)
    return new Type(a.buffer)
  }
  async function texture(info,color=false){
    const img=spec.images[spec.textures[info.index].extensions.EXT_texture_webp.source]
    const view=spec.bufferViews[img.bufferView]
    const blob=new Blob([new Uint8Array(raw,len+28+view.byteOffset,view.byteLength)],{type:img.mimeType})
    const bitmap=await createImageBitmap(blob,{imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'})
    const tex=new T.Texture(bitmap)
    tex.flipY=false
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
    tex.needsUpdate=true
    return tex
  }
  const bitmaps=Promise.all([texture(pbr.baseColorTexture,true),texture(material.normalTexture),texture(pbr.metallicRoughnessTexture)])
  const part={pos:data(primitive.attributes.POSITION,Int16Array),norm:data(primitive.attributes.NORMAL,Int8Array),
    uv:data(primitive.attributes.TEXCOORD_0,Uint16Array),face:data(primitive.indices,Uint32Array)}
  orient(part)
  const [map,normalMap,roughnessMap]=await bitmaps
  return {...part,map,normalMap,roughnessMap}
}

// Display-space reference axes from the anterior and posterior poles, superior vault and stem.
// Uniform scale only. No tissue registration or resampling of the source GLB.
const frame=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.006,-.148,-.047,'YXZ'))
const align=v=>v.applyMatrix4(frame).multiplyScalar(.965)
function orient(part) {
  const {pos,norm}=part
  const v=new T.Vector3()
  for(let i=0;i<pos.length;i+=4){
    align(v.fromArray(pos,i).multiplyScalar(1/32767)).multiplyScalar(32767)
    pos[i]=Math.round(v.x);pos[i+1]=Math.round(v.y);pos[i+2]=Math.round(v.z)
    v.fromArray(norm,i).transformDirection(frame).multiplyScalar(127)
    norm[i]=Math.round(v.x);norm[i+1]=Math.round(v.y);norm[i+2]=Math.round(v.z)
  }
}

// Snap the illustrative frontal fan to the outer left surface at the same viewing angle.
// Deliberately do not infer internal nuclei from the single-surface illustration.
export function surfaceTargets({pos},tips){
 const out=tips.map(()=>[0,0,-2]),scores=new Float32Array(tips.length).fill(-1e6)
 for(let i=0;i<pos.length;i+=4){
   const x=pos[i]/32767,y=pos[i+1]/32767,z=pos[i+2]/32767
   if(x>-.37||z<.12||y<-.02||y>.65)continue
   for(let j=0;j<tips.length;j++){
     const dx=tips[j][0]-x,dy=tips[j][1]-y
     const score=z-50*(dx*dx+dy*dy)
     if(score>scores[j]){scores[j]=score;out[j]=[x,y,z]}
   }
 }
 if(out.some((v,i)=>v[2]<.1||Math.hypot(v[0]-tips[i][0],v[1]-tips[i][1])>.09))throw Error('Frontal anchor mismatch')
 return out
}

// Estimate sky visibility on the actual mesh once, in tissue space. Thirteen
// opposing orthographic pairs sample both sides of folds, independent of the camera.
// This is a lighting attribute, never a label or anatomical measurement.
function visibility({pos,norm,face}){
 const count=pos.length/4, size=168, span=size*.42
 const hi=new Float32Array(size*size),lo=new Float32Array(size*size)
 const lit=new Float32Array(count),spanSum=new Float32Array(count)
 const offset=new Int32Array(count),along=new Float32Array(count)
 for(let a=0;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
   if(!a&&(b<0||(!b&&c<=0)))continue
   const axis=new T.Vector3(a,b,c).normalize()
   const u=new T.Vector3().crossVectors(axis,new T.Vector3(0,c?1:0,c?0:1)).normalize()
   const v=new T.Vector3().crossVectors(axis,u)
   hi.fill(-2);lo.fill(2)
   for(let i=0;i<count;i++){
     const j=i*4,x=pos[j]/32767,y=pos[j+1]/32767,z=pos[j+2]/32767
     const col=(size*.5+span*(u.x*x+u.y*y+u.z*z))|0
     const row=(size*.5+span*(v.x*x+v.y*y+v.z*z))|0
     const at=offset[i]=row*size+col,t=along[i]=axis.x*x+axis.y*y+axis.z*z
     if(t>hi[at])hi[at]=t
     if(t<lo[at])lo[at]=t
   }
   for(let i=0;i<count;i++){
     const j=i*4,k=offset[i],f=(axis.x*norm[j]+axis.y*norm[j+1]+axis.z*norm[j+2])/127
     const n=Math.abs(f)
     if(n<.09)continue
     const depth=f>0?hi[k]-along[i]:along[i]-lo[k]
     const shade=Math.min(1,Math.max(0,(depth-.012/n)*34))
     lit[i]+=n*(1-shade)
     spanSum[i]+=n
   }
 }
 for(let i=0;i<count;i++)lit[i]/=spanSum[i]||1
 const sum=new Float32Array(count),degree=new Uint16Array(count)
 for(let pass=0;pass<4;pass++){
   sum.fill(0);degree.fill(0)
   for(let i=0;i<face.length;i+=3){
     const a=face[i],b=face[i+1],c=face[i+2]
     sum[a]+=lit[b]+lit[c];sum[b]+=lit[a]+lit[c];sum[c]+=lit[a]+lit[b]
     degree[a]+=2;degree[b]+=2;degree[c]+=2
   }
   for(let i=0;i<count;i++)lit[i]=(sum[i]+3*lit[i])/(degree[i]+3)
 }
 return new T.BufferAttribute(lit,1)
}

function studioSurface(part,attr){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',attr(part.pos))
  geo.setAttribute('visibilityAO',visibility(part))
  geo.setAttribute('normal',attr(part.norm))
  geo.setAttribute('uv',new T.BufferAttribute(part.uv,2,true))
  geo.setIndex(new T.BufferAttribute(part.face,1))
  const mask={value:1},selected={value:0}
  const mat=new T.MeshStandardMaterial({map:part.map,normalMap:part.normalMap,roughnessMap:part.roughnessMap,
    roughness:1,metalness:0,normalScale:new T.Vector2(.62,.62)})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.frontal=mask;shader.uniforms.chosen=selected
    shader.vertexShader='attribute float visibilityAO; varying float cavity; varying vec3 tissueP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tissueP=position; cavity=visibilityAO;')
    shader.fragmentShader='varying float cavity; varying vec3 tissueP; uniform float frontal, chosen;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
      #include <map_fragment>
      // Retain the authored tissue detail. A graded tint indicates the anterior teaching area.
      float keyZone=length((tissueP-vec3(-.686,.248,.535))/vec3(.272,.25,.321));
      float zone=(1.-smoothstep(.76,1.05,keyZone+.10*(.5-cavity)))*frontal;
      float luminance=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      vec3 ground=mix(diffuseColor.rgb,vec3(1.31,1.125,1.032)*luminance,.78);
      diffuseColor.rgb=mix(ground,vec3(.061,1.07,1.59)*luminance*(1.+.36*chosen),zone*.94);
    `)
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor*.75+.275,.5,.81);
    `)
    .replace('#include <opaque_fragment>',`
      float fresnel=pow(1.-saturate(normal.z),3.0);
      float sky=smoothstep(.13,.995,cavity);
      vec3 wrap=diffuseColor.rgb*vec3(.156,.092,.07)*(.7-.36*normal.y);
      vec3 cavityTint=mix(vec3(.25,.158,.145),vec3(1.06,1.04,1.03),sky);
      outgoingLight=(outgoingLight+wrap)*cavityTint;
      outgoingLight+=fresnel*vec3(.119,.165,.212)*(.03+.97*sky)*(.5+.5*saturate(normal.y+.4));
      outgoingLight+=zone*vec3(.0,.059,.105)*(.4+.6*sky)*(.67+.8*chosen);
      outgoingLight=outgoingLight/(vec3(.934)+.43*outgoingLight);
      #include <opaque_fragment>
    `)
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.name='NaS Studio · gross anatomy'
  return {mesh,mask,selected}
}

function lights(world){
  world.add(new T.HemisphereLight(0xfff5ed,0x9793a1,.935))
  for(const [rgb,power,x,y,z] of [
    [0xfff0df,2.88,-4.8,5.7,3.1],[0xb4cde8,.69,4.2,.35,3.8],[0xaccff3,2.78,3.2,3.5,-3.8]
  ]){
    const light=new T.DirectionalLight(rgb,power)
    light.position.set(x,y,z);world.add(light)
  }
}

const vertexShader=`
 attribute vec4 shading;
 varying vec3 P,N,eye;
 varying vec2 sampleData;
 void main(){
   P=position;
   N=normalize(normalMatrix*normal);
   sampleData=shading.rg;
   vec4 viewPosition=modelViewMatrix*vec4(position,1.);
   eye=viewPosition.xyz;
   gl_Position=projectionMatrix*viewPosition;
 }`
// Only the co-registered MRI pair may be isolated in the cutaway.
const striatumParts=['Left-Caudate','Left-Putamen','Left-Accumbens-area']
const fragmentShader=`
 varying vec2 sampleData;
 varying vec3 N,P,eye;
 uniform float parcel, striatum, peel, focus, part, opening;
 uniform vec2 center;
 void main(){
   vec3 n=normalize(N);
   float sky=clamp(.52+.48*n.y,0.,1.);
   float key=clamp(.32+.68*dot(n,normalize(vec3(-.53,.8,.62))),0.,1.);
   float fill=clamp(dot(n,normalize(vec3(.67,.22,.55))),0.,1.);
   float rim=pow(max(.0,1.-max(.0,n.z)),2.6);
   float highlight=pow(max(0.,dot(n,normalize(vec3(-.28,.425,.86)))),22.);
   float ao=smoothstep(.025,1.,sampleData.r);
   float surface=step(part,1.5);
   float fossa=(1.-surface)*step(part,4.5);
   float nucleus=step(4.5,part);
   float under=1.-surface;
   float blue=smoothstep(.15,.89,sampleData.g)*parcel;
   float amber=nucleus*striatum;
   float tissue=mix(.16+.84*ao,.66+.34*ao,under);
   float soft=(.56*key+.18*fill+.26*sky);
   float exposure=clamp(.91+.17*P.y,.64,1.);
   vec3 shade=mix(vec3(.139,.077,.089),vec3(.36,.26,.26),sqrt(ao));
   vec3 ivory=vec3(.943,.754,.675);
   vec3 c=mix(shade,ivory,soft)*(.39+.73*tissue)*exposure;
   c+=vec3(.038,.068,.105)*fill*ao;
   c+=vec3(.16,.19,.215)*rim*(.13+.87*ao);
   c+=vec3(.15,.174,.18)*highlight*(.27+.73*ao);
   if(fossa>.5) {
    c=mix(vec3(.185,.125,.13),vec3(.93,.771,.69),soft)*(.75+.285*ao)+.13*rim+.14*highlight;
    if(part<2.5)c=mix(c,vec3(.91,.79,.664),.16);
   }
   if(peel>.5 && surface>.5) {
     c=mix(vec3(.095,.123,.166),vec3(.574,.649,.724),soft)*(.31+.78*ao)+.136*rim+.045*highlight;
   }
   vec3 ice=mix(vec3(.032,.158,.266),vec3(.235,.759,.938),soft)*(.47+.69*tissue)+.18*rim+.22*highlight;
   float caudate=step(part,5.5);
   vec3 light=mix(vec3(1.,.466,.255),vec3(1.,.806,.402),caudate);
   vec3 dark=mix(vec3(.24,.068,.041),vec3(.456,.195,.064),caudate);
   vec3 gold=mix(dark,light,soft)*(.56+.5*ao)+.12*rim+.19*highlight;
   if(nucleus>.5) c=mix(vec3(.21,.13,.15),vec3(.99,.75,.62),soft)*(.65+.47*ao)+.24*rim+.13*highlight;
   c=mix(c,ice*(1.+.14*focus),blue);
   c=mix(c,gold*(1.+.14*focus),amber);
   if(part>6.5){
    vec3 rose=mix(vec3(.36,.044,.185),vec3(1.,.49,.76),soft)+.18*rim+.16*highlight;
    c=mix(c,rose*(1.+.15*focus),striatum);
   }
   float alpha=1.;
   if(peel>.5 && surface>.5){
     // A view-space window follows the deep target as the camera turns.
     float dist=length((eye.xy-center)*vec2(.94,1.13));
     float radius=.765*opening;
     float edge=smoothstep(radius-.16,radius+.23,dist);
     float contour=1.-smoothstep(.0,.08,abs(dist-radius));
     float mixin=smoothstep(.0,.21,opening);
     c+=mixin*(.095*contour+.081*rim)*vec3(.68,.843,1.);
     alpha=mix(.94,.032+.765*edge+.115*rim+.31*blue,mixin);
   }
   gl_FragColor=vec4(c,clamp(alpha,0.,1.));
 }`
export function brain(canvas,model,exterior) {
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)return cloud(canvas,model)
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
 renderer.setClearColor(0x000000,0)
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,12)
 camera.position.z=4
 const attr=a=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true)
 const rig=new T.Group();world.add(rig);lights(world)
 let studio
 function addExterior(part){
   studio=studioSurface(part,attr)
   rig.add(studio.mesh)
 }
 if(exterior)addExterior(exterior)
 const plain=new T.ShaderMaterial({vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false})
 const center=new T.Vector2(),anchor=new T.Vector3()
 let pieces=[]
 function addMRI(parts){
   if(parts.length!==8||striatumParts.some((name,i)=>parts[5+i].name!==name))throw Error('Wrong MRI surface order')
   pieces=parts.map(({name,pos,norm,shade,face},i)=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',attr(pos))
   geometry.setAttribute('normal',attr(norm))
   geometry.setAttribute('shading',new T.BufferAttribute(shade,4,true))
   geometry.setIndex(new T.BufferAttribute(face,1))
   geometry.computeBoundingSphere()
   const uniforms={center:{value:center},opening:{value:.6},parcel:{value:0},striatum:{value:0},peel:{value:0},part:{value:i},focus:{value:0}}
   const surface=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader})
   const mesh=new T.Mesh(geometry,surface)
   mesh.name=name
   rig.add(mesh)
   let shell,film
   // The depth pass keeps overlapping gyri from accumulating multiple layers of mist.
   if(i<2){
     shell=new T.Mesh(geometry,plain);shell.renderOrder=2
     film=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,depthFunc:T.EqualDepth}))
     rig.add(shell,film)
   }
   return {mesh,uniforms,shell,film}
 })}
 if(model)addMRI(model)
 // Never queue continuous orbit renders faster than a slow GPU can finish them.
 let fence
 function ready(){
   if(!fence)return true
   const state=gl.clientWaitSync(fence,0,0)
   if(state===gl.TIMEOUT_EXPIRED)return false
   gl.deleteSync(fence);fence=null
   return true
 }
 return {mode:'webgl',ready,addMRI,addExterior,paint({w,h,r,cx,cy,yaw,pitch,dpr,opacity,blue,orange,pink,cut,selection,opening,structure,orbit}){
  if(fence){gl.deleteSync(fence);fence=null}
  canvas.style.opacity=opacity
  if(!opacity)return
  const ratio=orbit?Math.min(dpr,1.35):dpr
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(canvas.width!==W || canvas.height!==H)renderer.setSize(W,H,false)
  Object.assign(camera,{left:-cx/r,right:(w-cx)/r,top:cy/r,bottom:(cy-h)/r})
  camera.updateProjectionMatrix()
  rig.rotation.set(pitch,yaw,0,'XYZ')
  const useStudio=!!studio&&!cut
  if(studio){
   studio.mesh.visible=useStudio
   studio.mask.value=blue?(selection==='str'||selection==='snc'||selection==='nac'?.37:1):0
   studio.selected.value=Number(selection==='pfc')
  }
  anchor.set(-.088,-.016,.147).applyEuler(rig.rotation)
  center.set(anchor.x,anchor.y)
  pieces.forEach(({mesh,uniforms,shell,film},i)=>{
   mesh.visible=!useStudio&&(i<2?!cut:i<5||cut&&(i===7?pink:orange)&&(!structure||structure===striatumParts[i-5]))
   uniforms.opening.value=opening
   if(shell)shell.visible=film.visible=cut
   uniforms.parcel.value=blue?(selection==='str'||selection==='snc'||selection==='nac'||structure ? .24 : .85):0
   uniforms.striatum.value=i===7?(selection==='str'||selection==='snc'||selection==='pfc'?.45:1):(selection==='pfc'||selection==='vta'||selection==='nac'?.45:1)
   uniforms.peel.value=Number(cut)
   uniforms.focus.value=Number(i<2?selection==='pfc':!!structure||selection===(i===7?'nac':'str'))
  })
  renderer.render(world,camera)
  if(orbit){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
 }}
}

// A bounded software rasterizer uses the triangles and the same camera if WebGL is absent.
function cloud(canvas,parts) {
 const ctx=canvas.getContext('2d')
 let image,zbuf,projected
 return {mode:'software',paint({w,h,r,cx,cy,yaw,pitch,opacity,blue,orange,pink,cut}){
  canvas.style.opacity=opacity
  if(!opacity)return
  const scale=Math.min(1,900/w,750/h)
  w=Math.round(w*scale);h=Math.round(h*scale);cx*=scale;cy*=scale;r*=scale
  if(!image||canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h;image=ctx.createImageData(w,h);zbuf=new Float32Array(w*h)
    projected=new Float32Array(Math.max(...parts.map(p=>p.pos.length))*1.5)
  }
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
  const pixels=image.data;zbuf.fill(-2);pixels.fill(0)
  const v=projected
  for(const u of [2,3,4,5,6,7,0,1]){
   if(u>=5&&(!cut||!(u===7?pink:orange)))continue
   const {pos,norm,shade,face}=parts[u]
   const haze=cut&&u<2
   for(let i=0,j=0;i<pos.length;i+=4,j+=6){
    const x=pos[i]/32767,y=pos[i+1]/32767,z=pos[i+2]/32767,t=-b*x+a*z
    v[j]=cx+r*(x*a+z*b);v[j+1]=cy-r*(y*c-t*d);v[j+2]=t*c+y*d
    const nx=norm[i]/127,ny=norm[i+1]/127,nz=norm[i+2]/127,nz1=-b*nx+a*nz
    const L=Math.max(0,-.36*(nx*a+nz*b)+.74*(ny*c-nz1*d)+.59*(ny*d+nz1*c))
    const color=(105+126*L+14*y)*(u>=2?.8+.2*shade[i]/255:.39+.61*shade[i]/255)
    const pfc=blue&&shade[i+1]>108,str=orange&&u>=5&&u<7,rose=u===7
    v[j+3]=color*(rose?1.42:pfc?.29:str?1.39:haze?.49:1.11)
    v[j+4]=color*(rose?.52:pfc?1.05:haze?.71:.86)
    v[j+5]=color*(rose?.99:pfc?1.43:str?.37:haze?.92:.78)
   }
   for(let i=0;i<face.length;i+=3){
    const A=face[i]*6,B=face[i+1]*6,C=face[i+2]*6
    const x=v[A],y=v[A+1],bx=v[B]-x,by=v[B+1]-y,dx=v[C]-x,dy=v[C+1]-y
    const det=bx*dy-by*dx
    if(det>=-1e-7)continue
    const x0=Math.max(0,Math.ceil(x+Math.min(0,bx,dx))),x1=Math.min(w-1,Math.floor(x+Math.max(0,bx,dx)))
    const y0=Math.max(0,Math.ceil(y+Math.min(0,by,dy))),y1=Math.min(h-1,Math.floor(y+Math.max(0,by,dy)))
    for(let yy=y0;yy<=y1;yy++){
     for(let xx=x0;xx<=x1;xx++){
      const t=((xx-x)*dy-(yy-y)*dx)/det,q=((yy-y)*bx-(xx-x)*by)/det,k=1-t-q
      if(k<0||q<0||t<0)continue
      const idx=yy*w+xx,Z=k*v[A+2]+t*v[B+2]+q*v[C+2]
      if(Z<zbuf[idx])continue
      if(haze&&pixels[idx*4+3]===255)continue
      zbuf[idx]=Z
      for(let ch=3;ch<6;ch++)pixels[idx*4+ch-3]=k*v[A+ch]+t*v[B+ch]+q*v[C+ch]
      pixels[idx*4+3]=haze?148:255
     }
    }
   }
  }
  ctx.putImageData(image,0,0)
 }}
}

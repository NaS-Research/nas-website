import {AdditiveBlending,DataTexture,FloatType,Mesh,PlaneGeometry,RedFormat,ShaderMaterial,Vector2} from 'three';

const bands=['total','core','outer'];
// Sample counts and projection weights follow the reviewed orbital occupancies.
const lithium={name:'lithiumDensity',valence:1};
const beryllium={name:'berylliumDensity',valence:2};
const boron={name:'boronDensity',valence:3};
const carbon={name:'carbonDensity',valence:4};
const nitrogen={name:'nitrogenDensity',valence:5};
const profiles=new Map([
 ['NAS.ATOM.Z003.A006.q0',lithium],['NAS.ATOM.Z003.A007.q0',lithium],
 ['NAS.ATOM.Z004.A009.q0',beryllium],
 ['NAS.ATOM.Z005.A010.q0',boron],['NAS.ATOM.Z005.A011.q0',boron],
 ['NAS.ATOM.Z006.A012.q0',carbon],['NAS.ATOM.Z006.A013.q0',carbon],
 ['NAS.ATOM.Z007.A014.q0',nitrogen],
]);
const width=1024;

// Project the reviewed, independently normalized Roothaan–Hartree–Fock
// orbitals along the sight line. Rows share one exposure and one radial scale.
function project({basis_n_zeta_c:terms,rawNorm},valence) {
 const sCount=Math.min(2,valence),pCount=valence-sCount;
 const basis=terms.map(([n,z,a,b,p=0])=>{
  const scale=(2*z)**(n+.5)/Math.sqrt([1,2,24,720][n]);
  return [n,z,a*scale/Math.sqrt(rawNorm[0]),b*scale/Math.sqrt(rawNorm[1]),p*scale/Math.sqrt(rawNorm[2]??1)];
 });
 const data=new Float32Array(width*3);
 for(let i=0;i<width;i++){
  const radius=18*i/(width-1);
  let core=0,outer=0;
  for(let j=0;j<256;j++){
   const f=(j+.5)/256,r=Math.hypot(radius,24*f*f);
   let one=0,two=0,twoP=0;
   for(const [n,z,a,b,p] of basis){
    const radial=r**(n-1)*Math.exp(-z*r);
    one+=a*radial;
    two+=b*radial;
    twoP+=p*radial;
   }
   // Both sides of the plane, normalized per electron.
   const weight=96*f/(256*4*(2+valence)*Math.PI);
   core+=2*one*one*weight;
   // Weight the orientation-averaged 2p contribution by occupancy (one for boron, two for carbon, three for nitrogen).
   outer+=(sCount*two*two+pCount*twoP*twoP)*weight;
  }
  data[i]=core+outer;
  data[i+width]=core;
  data[i+2*width]=outer;
 }
 const texture=new DataTexture(data,width,3,RedFormat,FloatType);
 texture.needsUpdate=true;
 return texture;
}

export function setOrbitalBand(model,band){
 const row=bands.indexOf(band);
 const source=model?.userData?.atomicSource;
 const profile=profiles.get(source?.isotopeID);
 if(row<0||!profile)return false;
 const field=model.getObjectByName(profile.name);
 if(!field)return false;
 field.material.uniforms.band.value=row;
 const geometry=model.getObjectByName('samples').geometry;
 // Valence includes every sample beyond the 1s core, including the 2p range.
 const coreCount=source.sampleRanges[0].count;
 const start=band==='outer'?coreCount:0;
 geometry.setDrawRange(start,band==='core'?coreCount:geometry.attributes.position.count-start);
 return true;
}

export function installOrbitalDensity(model){
 const source=model.userData.atomicSource;
 const {sampleRanges:ranges,basis_n_zeta_c:terms,rawNorm}=source;
 const profile=profiles.get(source.isotopeID);
 if(!profile)throw Error('Unexpected orbital density data.');
 const hasP=profile.valence>2;
 const orbitals=hasP?['1s','2s','2p']:['1s','2s'];
 const populations=[2,Math.min(2,profile.valence),Math.max(0,profile.valence-2)];
 if(ranges?.length!==orbitals.length||ranges.some(({orbital,first,count},i)=>
     orbital!==orbitals[i]||first!==65536*i||count!==32768*populations[i])||
    terms?.length!==(hasP?12:7)||terms.some(row=>row.length!==orbitals.length+2||!row.every(Number.isFinite)||
     ![1,2,3].includes(row[0])||row[1]<=0)||
    rawNorm?.length!==orbitals.length||rawNorm.some(n=>!Number.isFinite(n)||n<=0))
  throw Error('Unexpected orbital density data.');
 if(model.getObjectByName(profile.name))return;
 const column=project(source,profile.valence);
 // Billboard in the plane through the model origin, at the same scale as the
 // samples. Rotating the observer must not tilt the spherical density field.
 const field=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
  transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{column:{value:column},center:{value:column.image.data[0]},band:{value:0}},
  vertexShader:`
   varying vec2 q;
   void main(){
    q=position.xy;
    vec4 eye=modelViewMatrix[3];
    eye.xy+=q*length(modelViewMatrix[0].xyz);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   uniform sampler2D column;
   uniform float center;
   uniform int band;
   varying vec2 q;
   void main(){
    float radius=length(q);
    if(radius>=1.)discard;
    float at=radius*1023.;
    int k=int(at);
    float prob=mix(texelFetch(column,ivec2(k,band),0).r,
                   texelFetch(column,ivec2(k+1,band),0).r,fract(at))/center;
    float tone=log(1.+9800.*prob)/log(9801.);
    vec3 col=mix(vec3(.017,.25,.30),vec3(.16,.83,.80),tone);
    col=mix(col,vec3(.89,1.,.99),pow(tone,6.));
    gl_FragColor=vec4(col*tone*tone,.98);
    #include <colorspace_fragment>
   }`
 }));
 field.name=profile.name;
 field.userData.orbitalDensity=true;
 field.scale.setScalar(18);
 field.renderOrder=-2;
 field.raycast=()=>{};
 model.getObjectByName('rho').add(field);

 const points=model.getObjectByName('samples');
 points.material.dispose();
 points.material=new ShaderMaterial({
  transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
  uniforms:{size:{value:1.4},alpha:{value:.33}},
  vertexShader:`
   uniform float size;
   varying float radius;
   void main(){
    radius=length(position);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=size;
   }`,
  fragmentShader:`
   varying float radius;
   uniform float alpha;
   void main(){
    float d=distance(gl_PointCoord,vec2(.5));
    if(d>.5)discard;
    float fade=${profile!==lithium?'.004+.996*smoothstep(.25,2.3,radius)':'.006+.994*smoothstep(.45,3.1,radius)'};
    gl_FragColor=vec4(.52,.95,.93,alpha*fade*(1.-smoothstep(.16,.5,d)));
   }`
 });
 const viewport=new Vector2();
 // Three updates the model-view matrix immediately before the material hook.
 points.material.onBeforeRender=(renderer,scene,camera)=>{
  renderer.getSize(viewport);
  const extent=Math.min(viewport.x,viewport.y);
  const depth=Math.max(.001,-points.modelViewMatrix.elements[14]);
  const zoom=2*camera.projectionMatrix.elements[5]/(Math.min(1,camera.aspect)*depth);
  const uniforms=points.material.uniforms;
  uniforms.size.value=Math.max(1.3,extent*Math.min(2,renderer.getPixelRatio())/265)*Math.sqrt(zoom);
  uniforms.alpha.value=(profile!==lithium?Math.min(.35,extent/2140):Math.min(.57,extent/1250))*zoom**.45;
 };
 setOrbitalBand(model,'total');
}

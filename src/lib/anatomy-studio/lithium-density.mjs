import {AdditiveBlending,DataTexture,FloatType,Mesh,PlaneGeometry,RedFormat,ShaderMaterial,Vector2} from 'three';

const bands=['total','core','outer'];
// Neutral, reviewed isotopes only. Each electron contributes the same number
// of samples, including all six electrons in the filled 2p shell of Na–Cu.
const samplesPerElectron=32768;
const width=1024,radius=18;
const orbitals=['1s','2s','2p','3s','3p','4s','3d'];
const profiles=new Map();
for(const [element,z,masses] of [
 ['lithium',3,[6,7]],['beryllium',4,[9]],['boron',5,[10,11]],['carbon',6,[12,13]],
 ['nitrogen',7,[14,15]],['oxygen',8,[16,17,18]],['fluorine',9,[19]],['neon',10,[20,21,22]],
 ['sodium',11,[23]],['magnesium',12,[24,25,26]],['aluminum',13,[27]],['silicon',14,[28,29,30]],
 ['phosphorus',15,[31]],['sulfur',16,[32,33,34,36]],['chlorine',17,[35,37]],['argon',18,[36,38,40]],
 ['potassium',19,[39,40,41]],['calcium',20,[40,42,43,44,46,48]],
 ['scandium',21,[45]],['titanium',22,[46,47,48,49,50]],['vanadium',23,[50,51]],['chromium',24,[50,52,53,54]],
 ['manganese',25,[55]],['iron',26,[54,56,57,58]],['cobalt',27,[59]],
 ['nickel',28,[58,60,61,62,64]],['copper',29,[63,65]],
]){
 const core=z>18?18:z>10?10:2;
 const valence=z-core;
 const populations=core===18?[2,2,6,2,6]:core===10?[2,2,6]:[2];
 // The GLBs store 4s before 3d. Neutral Cr and Cu have 4s¹ 3d⁵ and 4s¹ 3d¹⁰.
 const sCount=(z===24||z===29)?1:Math.min(2,valence);
 populations.push(sCount);
 if(valence>sCount)populations.push(valence-sCount);
 for(const mass of masses){
  const id='NAS.ATOM.Z'+String(z).padStart(3,'0')+'.A'+String(mass).padStart(3,'0')+'.q0';
  profiles.set(id,{name:element+'Density',z,mass,core,populations});
 }
}

function checkedProfile(source){
 const profile=profiles.get(source?.isotopeID);
 if(!profile)throw Error('Unexpected orbital density data.');
 const {sampleRanges:ranges,basisColumns:columns,basis_n_zeta_c:terms,rawNorm}=source;
 const {z,mass,populations}=profile;
 const count=populations.length;
 const rowCount=[0,0,7,12,15,18,18,23][count];
 if(source.atomicNumber!==z||source.massNumber!==mass||source.charge!==0||
    !Array.isArray(ranges)||ranges.length!==count||
    !Array.isArray(columns)||columns.length!==count+2||columns[0]!=='n'||columns[1]!=='zeta'||
    !Array.isArray(terms)||terms.length!==rowCount||terms.some(row=>!Array.isArray(row)||
     row.length!==count+2||!row.every(Number.isFinite)||!Number.isInteger(row[0])||row[0]<1||row[0]>(count>=6?4:3)||row[1]<=0)||
    !Array.isArray(rawNorm)||rawNorm.length!==count||rawNorm.some(n=>!Number.isFinite(n)||n<=0))
  throw Error('Unexpected orbital density data.');
 let first=0;
 for(const [i,population] of populations.entries()){
  const range=ranges[i];
  if(columns[i+2]!=='c_'+orbitals[i]||range?.orbital!==orbitals[i]||
     range.first!==first||range.count!==samplesPerElectron*population)
   throw Error('Unexpected orbital density data.');
  first+=range.count;
 }
 return profile;
}

// The viewer and thumbnail share three rows (total, core, valence), a single
// radial scale in Bohr radii and the total projection's central exposure.
export function projectOrbitalDensity(source){
 const {z,core:coreElectrons,populations}=checkedProfile(source);
 const {basis_n_zeta_c:terms,rawNorm}=source;
 const steps=z<9?256:512;
 const [oneS,twoS,twoP=0,threeS=0,threeP=0,fourS=0,threeD=0]=populations;
 const basis=terms.map(([n,zeta,...coefficients])=>{
  const scale=(2*zeta)**(n+.5)/Math.sqrt([1,2,24,720,40320][n]);
  return [n,zeta,...orbitals.map((_,i)=>(coefficients[i]??0)*scale/Math.sqrt(rawNorm[i]??1))];
 });
 const data=new Float32Array(width*3);
 for(let i=0;i<width;i++){
  const offset=radius*i/(width-1);
  let core=0,outer=0;
  for(let j=0;j<steps;j++){
   const f=(j+.5)/steps,r=Math.hypot(offset,24*f*f);
   let a=0,b=0,c=0,d=0,e=0,h=0,k=0;
   for(const [n,zeta,k1s,k2s,k2p,k3s,k3p,k4s,k3d] of basis){
    const radial=r**(n-1)*Math.exp(-zeta*r);
    a+=k1s*radial;
    b+=k2s*radial;
    c+=k2p*radial;
    d+=k3s*radial;
    e+=k3p*radial;
    h+=k4s*radial;
    k+=k3d*radial;
   }
   // Both sides of the plane, normalized per electron. The p and d contributions
   // are orientation averages weighted by the full subshell occupancy.
   const weight=96*f/(steps*4*z*Math.PI);
   // For K–Cu, 3s² 3p⁶ belongs to the argon core. The valence
   // band includes both 4s and any occupied 3d states.
   let inner=oneS*a*a;
   if(coreElectrons>=10)inner=inner+twoS*b*b+twoP*c*c;
   if(coreElectrons===18)inner=inner+threeS*d*d+threeP*e*e;
   const valence=coreElectrons===18?fourS*h*h+threeD*k*k:
    coreElectrons===10?threeS*d*d+threeP*e*e:twoS*b*b+twoP*c*c;
   core+=inner*weight;
   outer+=valence*weight;
  }
  data[i]=core+outer;
  data[i+width]=core;
  data[i+2*width]=outer;
 }
 return {data,width,radius,gain:coreElectrons===18?105000:coreElectrons===10?38000:9800};
}

export function setOrbitalBand(model,band){
 const row=bands.indexOf(band);
 const profile=profiles.get(model?.userData?.atomicSource?.isotopeID);
 if(row<0||!profile)return false;
 const field=model.getObjectByName(profile.name);
 const geometry=model.getObjectByName('samples')?.geometry;
 if(!field?.userData.orbitalDensity||!geometry)return false;
 field.material.uniforms.band.value=row;
 const coreCount=profile.core*samplesPerElectron;
 const start=band==='outer'?coreCount:0;
 geometry.setDrawRange(start,band==='core'?coreCount:geometry.attributes.position.count-start);
 return true;
}

export function installOrbitalDensity(model){
 const source=model.userData.atomicSource;
 const profile=checkedProfile(source);
 const points=model.getObjectByName('samples');
 if(points?.geometry?.attributes?.position?.count!==profile.z*samplesPerElectron)
  throw Error('Unexpected orbital density data.');
 if(model.getObjectByName(profile.name))return;
 const {data,gain}=projectOrbitalDensity(source);
 const column=new DataTexture(data,width,3,RedFormat,FloatType);
 column.needsUpdate=true;
 const fade=profile.core===18?'.00012+.030*smoothstep(.30,1.45,radius)+.26*smoothstep(1.65,3.6,radius)+.57*smoothstep(3.8,6.3,radius)':
  profile.core===10?'.00025+.026*smoothstep(.30,1.45,radius)+.66*smoothstep(1.65,3.8,radius)':
  profile.z===3?'.006+.994*smoothstep(.45,3.1,radius)':'.004+.996*smoothstep(.25,2.3,radius)';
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
    float tone=log(1.+${gain}.*prob)/log(${gain+1}.);
    vec3 col=mix(vec3(.017,.25,.30),vec3(.16,.83,.80),tone);
    col=mix(col,vec3(.89,1.,.99),pow(tone,6.));
    gl_FragColor=vec4(col*tone*tone,.98);
    #include <colorspace_fragment>
   }`
 }));
 field.name=profile.name;
 field.userData.orbitalDensity=true;
 field.scale.setScalar(radius);
 field.renderOrder=-2;
 field.raycast=()=>{};
 model.getObjectByName('rho').add(field);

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
    float fade=${fade};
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
  uniforms.alpha.value=(profile.z!==3?Math.min(.35,extent/2140):Math.min(.57,extent/1250))*zoom**.45;
 };
 setOrbitalBand(model,'total');
}

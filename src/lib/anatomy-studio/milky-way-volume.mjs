import {BackSide, BoxGeometry, Data3DTexture, GLSL3, LinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector3, Vector4, AdditiveBlending, Color} from 'three';

export async function buildMilkyWay(gltf) {
 const meta = gltf.parser.json.extras?.milkyWayVolume;
 if (!meta || !(Array.isArray(meta.dim) && meta.dim.length===3 && meta.dim.every(n=>Number.isInteger(n)&&n>0&&n<=320))) throw Error('Invalid Milky Way density grid.');
 if(meta.dim.reduce((x,y)=>x*y,4)>46_000_000) throw Error('Milky Way density grid exceeds its memory budget.');
 const data=new Uint8Array(await gltf.parser.getDependency('bufferView', meta.bufferView));
 if(data.length!==meta.dim.reduce((x,y)=>x*y,4)) throw Error('Milky Way density grid length mismatch.');
 const root=gltf.scene;
 const map=new Data3DTexture(data,...meta.dim);
 map.format=RGBAFormat;map.minFilter=map.magFilter=LinearFilter;map.unpackAlignment=1;map.needsUpdate=true;
 const lo=new Vector3(...meta.lower),hi=new Vector3(...meta.upper),dims=hi.clone().sub(lo);
 const uniforms={dustAmount:{value:1},densityMap:{value:map},lower:{value:lo},span:{value:dims},decode:{value:new Vector4(...meta.decode)}};
 const declaration=`
 precision highp sampler3D;
 uniform sampler3D densityMap;
 uniform vec3 lower, span;
 uniform vec4 decode;
 uniform float dustAmount;
 vec4 coefficients(vec3 p) {
  vec3 uv=(p-lower)/span;
  if (any(lessThan(uv,vec3(0.)))||any(greaterThan(uv,vec3(1.))))return vec4(0.);
  vec4 v=texture(densityMap,uv);
  return v*v*decode*vec4(vec3(1.),dustAmount);
 }
 vec2 rayBox(vec3 origin,vec3 direction) {
  vec3 safeDirection=mix(vec3(.000001),direction,greaterThan(abs(direction),vec3(.000001)));
  vec3 a=(lower-origin)/safeDirection;vec3 b=(lower+span-origin)/safeDirection;
  vec3 nearT=min(a,b);vec3 farT=max(a,b);
  return vec2(max(0.,max(nearT.x,max(nearT.y,nearT.z))),min(farT.x,min(farT.y,farT.z)));
 }`;
 const mat=new ShaderMaterial({
 glslVersion:GLSL3,side:BackSide,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,toneMapped:false,uniforms,
 vertexShader:`
 out vec3 surface;
 void main(){surface=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);}`,
 fragmentShader:`
 in vec3 surface;
 layout(location=0) out vec4 color;
 ${declaration}
 void main(){
  vec3 ray=normalize(surface-cameraPosition);
  vec2 t=rayBox(cameraPosition,ray);
  float sampleCount=clamp(ceil((t.y-t.x)*9.),80.,168.);
  float stepSize=(t.y-t.x)/sampleCount;
  if(stepSize<=0.)discard;
  vec3 light=vec3(0.);float remaining=1.;
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<168;i++){
   if(float(i)>=sampleCount)break;
   vec4 m=coefficients(cameraPosition+ray*(t.x+(float(i)+jitter)*stepSize));
   float pass=exp(-m.a*stepSize);
   float weight=m.a>.0001?(1.-pass)/m.a:stepSize;
   // Preserve the faint blue arms and rose ionized-gas knots while controlling the core highlights.
   vec3 palette=m.rgb;
   float rose=smoothstep(1.4,2.5,palette.r/max(palette.g,.001));
   float cool=smoothstep(1.0,1.38,palette.b/max(palette.r,.001));
   palette*=mix(vec3(1.),vec3(1.18,.96,1.13),rose);
   palette*=mix(vec3(1.),vec3(.93,1.04,1.20),cool);
   light+=remaining*palette*weight;
   remaining*=pass;
   if(remaining<.005)break;
  }
  light*=1.64;
  light/=1.+max(light.r,max(light.g,light.b))*.82;
  // The accumulated emission is already weighted by transmittance.
  // Let the background through where the galaxy has low optical depth.
  color=vec4(pow(light,vec3(1./2.2)),1.-remaining);
 }`
 });
 const box=new Mesh(new BoxGeometry(...dims.toArray()),mat);box.position.copy(lo).addScaledVector(dims,.5);box.renderOrder=-1;root.add(box);
 for (const point of root.children) {
  if (!point.isPoints) continue;
  if (!point.geometry.hasAttribute('_radius')) throw Error('Invalid Milky Way stellar layer.');
  const {linearColor,strength}=point.userData;
  const old = point.material;
  point.material=new ShaderMaterial({glslVersion:GLSL3,vertexShader:stellarVertex,fragmentShader:stellarFragment(declaration),
    transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
    uniforms:{...uniforms,focalPixels:{value:1},pointEnergy:{value:1},tint:{value:new Color(...linearColor)},weight:{value:Math.min(.27,.084*strength)}}});
  point.renderOrder=1; old.dispose();
 }
 return root;
}
const stellarVertex=`
in float _radius;
out vec3 starPosition;
uniform float focalPixels;

void main() {
 starPosition=(modelMatrix*vec4(position,1.)).xyz;
 vec4 v=modelViewMatrix*vec4(position,1.0);
 gl_Position=projectionMatrix*v;
 float px=_radius*focalPixels/max(0.01,-v.z);
 gl_PointSize=clamp(1.1+px,1.2,2.8);
}`;
const stellarFragment=(volumeDeclaration)=>`
in vec3 starPosition;
layout(location=0) out vec4 starColor;
${volumeDeclaration}
uniform vec3 tint;
uniform float weight, pointEnergy;

void main() {
 vec2 p=gl_PointCoord*2.-1.;
 float r=dot(p,p);
 if (r>=1.) discard;
 float fall=1.-smoothstep(.19,1.,r);

 vec3 toward=starPosition-cameraPosition;
 vec3 ray=normalize(toward);
 vec2 interval=rayBox(cameraPosition,ray);
 float ds=max(0.,min(interval.y,length(toward))-interval.x)/12.;
 float optical=0.;
 for(int i=0;i<12;i++){
  optical+=coefficients(cameraPosition+ray*(interval.x+(float(i)+.5)*ds)).a*ds;
 }
 starColor=vec4(pow(tint,vec3(1./2.2)),weight*pointEnergy*fall*exp(-2.1*r-optical));

}`;

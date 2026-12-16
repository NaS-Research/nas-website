import {DataTexture, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, RedFormat, RGFormat, ShaderMaterial, Vector3} from 'three';

const fragmentShader = /* glsl */ `
varying vec2 screen;
uniform sampler2D paths, disk;
uniform vec3 cameraX, cameraY, cameraZ;
uniform float halfWidth, halfHeight;
vec2 radialSample(vec2 uv){
 // Native RG channels are the inverse radius at the first and second equatorial crossing.
 // Our physical LUT is 6144 × 640, packed as three 2048 × 640 stripes for mobile.
 float col=clamp(uv.x*6144.0-.5,0.,6143.);
 float row=clamp(uv.y*640.0,.5,639.5);
 float layer=floor(col/2048.);
 float x=col-layer*2048.;
 vec2 a=texture2D(paths,vec2((min(x,2047.)+.5)/2048.,(row+layer*640.)/1920.)).rg;
 if(x>2047. && layer<2.){
  vec2 b=texture2D(paths,vec2(.5/2048.,(row+(layer+1.)*640.)/1920.)).rg;
  a=mix(a,b,x-2047.);
 }
 return a;
}
float flow(float invR, vec3 dir, vec3 D, float polarity){
 float r=1./max(invR,.02);
 if(r>=18. || r<=3.49) return 0.;
 vec3 tangent=vec3(-dir.y,dir.x,0.);
 // The Blender-baked texture is emissivity only: it has no ring, shadow, or view baked in.
 float field=texture2D(disk,(r*dir.xy)/36.+.5).r;
 float boost=pow(max(1.-.64*polarity*dot(tangent,D),0.),3.9);
 float n=clamp((dot(dir,D)+.6)/1.02,0.,1.);
 float nearMix=n*n*n*(n*(n*6.-15.)+10.);
 return field*boost*mix(.17,1.22,nearMix);
}
vec3 copper(float v){
 if(v<.035) return mix(vec3(.000015,.00002,.00004),vec3(.035,.004,.001),v/.035);
 if(v<.22) return mix(vec3(.035,.004,.001),vec3(.37,.057,.009),(v-.035)/.185);
 if(v<.55) return mix(vec3(.37,.057,.009),vec3(1.15,.31,.046),(v-.22)/.33);
 if(v<.86) return mix(vec3(1.15,.31,.046),vec3(3.1,1.25,.31),(v-.55)/.31);
 return mix(vec3(3.1,1.25,.31),vec3(6.,4.,2.3),(v-.86)/.14);
}
void main(){
 vec3 P=cameraX*(screen.x*halfWidth)+cameraY*(screen.y*halfHeight);
 vec3 D=normalize(cameraZ-P/400.);
 vec3 B=P-D*dot(P,D);
 float impact=length(B);
 vec3 col=vec3(0.);
 if(impact>1.e-5 && impact<32.){
  B/=impact;
  float angle=atan(abs(D.z),-(D.z>=0.?1.:-1.)*B.z);
  vec3 crossed=D*cos(angle)+B*sin(angle);
  vec2 u=radialSample(vec2(impact/32.,angle/3.141592653589793));
  float light=.68*(flow(u.r,crossed,D,1.) + .15*flow(u.g,-crossed,D,-1.));
  col=copper(light/(light+1.25));
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;

function r16(data,width,height,format){
 const t=new DataTexture(new Uint16Array(data),width,height,format,HalfFloatType);
 t.minFilter=t.magFilter=LinearFilter;
 t.needsUpdate=true;
 return t;
}
export async function buildSagittarius(gltf){
 const m=gltf.parser.json.extras?.sagittariusLensing;
 if(m?.schema!==1 || m.lut!==0 || m.field!==1 || m.lutWidth!==6144 || m.lutHeight!==640 || m.diskSize!==1024)
  throw Error('Unsupported black hole lensing data.');
 const [lut,field]=await Promise.all([gltf.parser.getDependency('bufferView',m.lut),gltf.parser.getDependency('bufferView',m.field)]);
 if(lut.byteLength!==15_728_640 || field.byteLength!==2_097_152) throw Error('Black hole lensing data length mismatch.');
 const material=new ShaderMaterial({
  uniforms:{paths:{value:r16(lut,2048,1920,RGFormat)},disk:{value:r16(field,1024,1024,RedFormat)},
   cameraX:{value:new Vector3(1,0,0)},cameraY:{value:new Vector3(0,1,0)},cameraZ:{value:new Vector3(0,0,1)},
   halfWidth:{value:18.27},halfHeight:{value:10.28}},
  vertexShader:`varying vec2 screen;void main(){ screen=position.xy;gl_Position=vec4(screen,0.,1.); }`,fragmentShader,
  depthTest:false,depthWrite:false,
 });
 const view=new Mesh(new PlaneGeometry(2,2),material);
 view.frustumCulled=false;
 view.name='NaS Schwarzschild lensing · ray evaluation';
 return view;
}

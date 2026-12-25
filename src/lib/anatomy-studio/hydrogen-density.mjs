import {BackSide, Color, Mesh, ShaderMaterial, SphereGeometry} from 'three';

// The native field is exp(-2r)/π in Bohr units. Only the projected light is mapped
// to screen opacity. Midpoints spaced quadratically resolve the peak at r=0.
export function columnDensity(radius) {
 let sum=0;
 for(let i=0;i<48;i++){
  const u=(i+.5)/48;
  sum+=Math.exp(-2*Math.hypot(radius,9*u*u))*18*u/48;
 }
 return 2*sum/Math.PI;
}

export function installHydrogenDensity(root) {
 // The spherical boundary is a rasterization proxy. Only integrated density is visible.
 // Uniform scale is fixed at 0.5 scene units per a₀. The opening camera stays outside.
 const material=new ShaderMaterial({
  side:BackSide,transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{tint:{value:new Color(0x6ed4cf)}},
  vertexShader:`
   varying vec3 vEye, vCenter;
   void main(){
    vEye=(modelViewMatrix*vec4(position,1.)).xyz;
    vCenter=modelViewMatrix[3].xyz;
    gl_Position=projectionMatrix*vec4(vEye,1.);
   }`,
  fragmentShader:`
   uniform vec3 tint;
   varying vec3 vEye,vCenter;
   void main(){
    float r=2.0*length(cross(normalize(vEye),vCenter));
    float sum=0.;
    for(int i=0;i<48;i++){
     float u=(float(i)+.5)/48.;
     float z=9.*u*u;
     sum+=exp(-2.*sqrt(r*r+z*z))*18.*u/48.;
    }
    float radiance=6.6*2.*sum/3.141592654;
    gl_FragColor=vec4(tint,1.-exp(-radiance));
    #include <colorspace_fragment>
   }`
 });
 const field=new Mesh(new SphereGeometry(9,48,32),material);
 field.name='density1s';
 field.renderOrder=-1;
 field.raycast=()=>{};
 root.add(field);
}

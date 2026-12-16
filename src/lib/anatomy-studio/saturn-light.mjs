import {Quaternion,Vector3} from 'three';

// Blender v02 directional light location transformed from Z-up to glTF Y-up.
export const saturnSunPosition=Object.freeze([-6,5.4,3]);

export function applySaturnShadow(material,node,sunlightBlend,sunPosition=saturnSunPosition) {
 const direction=new Vector3(...sunPosition).normalize();
 const globe=material.name==='Saturn cloud bands and historical storm';
 const ring=/^[ABC] Ring \|/.test(material.name);
 if (!globe&&!ring) return;
 const inverse=new Quaternion();
 const localSun={value:direction.clone()};
 const shadowStrength={value:sunlightBlend.current};
 // Every matching mesh shares the tilted ring-system parent. Undo its world
 // rotation to trace the fixed Sun direction in dimensionless Saturn radii.
 material.onBeforeRender=()=>{
  node.parent.getWorldQuaternion(inverse).invert();
  localSun.value.copy(direction).applyQuaternion(inverse);
  shadowStrength.value=sunlightBlend.current;
 };
 material.customProgramCacheKey=()=>globe?'saturn-ring-shadow-v1':'saturn-globe-shadow-v1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.nasSaturnLight=localSun;
  shader.uniforms.nasSaturnShadowStrength=shadowStrength;
  shader.vertexShader='varying vec3 nasSaturnPoint;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',
   '#include <begin_vertex>\nnasSaturnPoint = position * '+(globe?'vec3(1.,.90203762,1.)':'vec3(1.)')+';');
  shader.fragmentShader='uniform vec3 nasSaturnLight;\nuniform float nasSaturnShadowStrength;\nvarying vec3 nasSaturnPoint;\n'+shader.fragmentShader.replace(
   '#include <opaque_fragment>',
   (globe?`
    // Intersect the ray to the Sun with the equatorial ring plane, and use
    // the A/B/C annuli in equatorial radii. The Cassini gap transmits light.
    float dy=nasSaturnLight.y;
    if(abs(dy)>.0001){
      float t=-nasSaturnPoint.y/dy;
      if(t>0.0){
       float r=length((nasSaturnPoint+t*nasSaturnLight).xz);
       float w=max(fwidth(r),.0012);
       float c=smoothstep(1.23877-w,1.23877+w,r)*(1.0-smoothstep(1.52651-w,1.52651+w,r));
       float b=smoothstep(1.52651-w,1.52651+w,r)*(1.0-smoothstep(1.95095-w,1.95095+w,r));
       float a=smoothstep(2.02712-w,2.02712+w,r)*(1.0-smoothstep(2.26953-w,2.26953+w,r));
       outgoingLight*=1.0-nasSaturnShadowStrength*(.29*c+.83*b+.60*a);
      }
    }
   `:`
    // The reciprocal shadow: test the ray to the Sun against the oblate globe.
    vec3 scale=vec3(1.,1.1086012,1.);
    vec3 p=nasSaturnPoint*scale, d=nasSaturnLight*scale;
    float t=-dot(p,d)/dot(d,d);
    if(t>0.0){
     float edge=length(p+t*d);
     float w=max(fwidth(edge),.001);
     outgoingLight*=mix(1.0,mix(.095,1.0,smoothstep(1.0-w,1.0+w,edge)),nasSaturnShadowStrength);
    }
   `)+'\n#include <opaque_fragment>');
 };
}

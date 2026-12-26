import {Vector3} from 'three';

// NIST CODATA 2022 rest masses in unified atomic mass units (Da).
// https://physics.nist.gov/cuu/Constants/Table/allascii.txt
const particles=[
 {node:'schematicProton',name:'Proton',charge:'+1',mass:1.0072764665789},
 {node:'schematicNeutron',name:'Neutron',charge:'0',mass:1.00866491606},
 {node:'electron',name:'Electron',charge:'−1',mass:0.0005485799090441},
];

export function bohrLegend(layer){
 return particles.flatMap(({node,...particle})=>{
  const mesh=layer.getObjectByName(node);
  return mesh?[{...particle,color:'#'+mesh.material.color.getHexString()}]:[];
 });
}

// Volumes encode mass rather than a physical radius. The electron is pointlike
// at measured scales. Keep its screen marker legible when the camera pulls back.
export function bohrMarkerScale(layer){
 const proton=layer.getObjectByName('schematicProton');
 const baseRadius=mesh=>{
  const geometry=mesh.geometry;
  if(!geometry.boundingSphere)geometry.computeBoundingSphere();
  return geometry.boundingSphere.radius;
 };
 const reference=baseRadius(proton)*proton.scale.x;
 const markers=particles.slice(1).flatMap(({node,mass})=>{
  const mesh=layer.getObjectByName(node);
  if(!mesh)return [];
  const radius=baseRadius(mesh);
  return [{mesh,radius,scale:reference*Math.cbrt(mass/particles[0].mass)/radius}];
 });
 const point=new Vector3(),scale=new Vector3(),forward=new Vector3();
 return (camera,height)=>{
  if(!height)return;
  const unit=layer.getWorldScale(scale).x;
  camera.getWorldDirection(forward);
  const pixelsToUnits=Math.tan(camera.fov*Math.PI/360)/(height*unit*camera.zoom);
  for(const marker of markers){
   const {mesh,radius}=marker;
   const depth=mesh.getWorldPosition(point).sub(camera.position).dot(forward);
   const minimum=mesh.name==='electron'?6*depth*pixelsToUnits/radius:0;
   mesh.scale.setScalar(Math.max(marker.scale,minimum));
  }
 };
}

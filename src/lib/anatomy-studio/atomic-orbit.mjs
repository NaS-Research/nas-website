import {Vector3} from 'three';
import {schematicMotion,usesHydrogenComparison} from './atomic-views.mjs';

// These are viewing angles, not physical spin axes or electron velocities.
// Work in model space, independent of any viewer parents in the scene graph.
function direction(node,model,vector) {
 for(let part=node;part!==model;part=part.parent)vector.applyQuaternion(part.quaternion);
 return vector.normalize();
}

export function atomicOrbit(model,id) {
 const layer=model.getObjectByName(id);
 const front=new Vector3(0,0,1);
 // The reviewed elements from helium through ruthenium are authored Y-up with one tilted section through an intact sphere.
 // The opening direction shows the slice obliquely throughout the bounded turn.
 const number=model.userData.atomicSource?.atomicNumber;
 const yUp=Number.isInteger(number)&&number>=2&&number<=44;
 const up=direction(layer,model,yUp?new Vector3(0,1,0):new Vector3(0,0,1));
 if(yUp&&number>=3&&id==='nucleus'){
  // Invert the reviewed YXZ pose so the camera moves and the nucleons stay fixed.
  const {yaw,pitch}=model.userData.nucleusFrame??{yaw:-.14,pitch:.13};
  front.applyAxisAngle(up,-yaw).applyAxisAngle(new Vector3(1,0,0),-pitch);
 }
 const cutaway=id==='iso90';
 if(cutaway&&!yUp) {
  // The two colored half-disks meet at the cut axis. Aim between them
  // and keep that shared edge vertical, including the nested GLB tilt.
  const radial=name=>{
   const face=layer.getObjectByName(name);
   if(!face.geometry.boundingBox)face.geometry.computeBoundingBox();
   return direction(face,model,face.geometry.boundingBox.getCenter(new Vector3()));
  };
  const left=radial('section176'),right=radial('section240');
  up.crossVectors(left,right).normalize();
  front.addVectors(left,right).normalize();
 }
 // A fixed marker has no trajectory normal. In that case retain the layer’s authored up axis.
 const movingElectron=id==='bohr' && !yUp && !usesHydrogenComparison(model) && !layer.userData.stationary;
 if(movingElectron) {
  // Orbit the camera about the sampled path's normal. Preserve both the
  // original projected ellipse and the electron's independent 30 Hz track.
  const points=layer.userData.centres;
  const normal=new Vector3().fromArray(points).cross(new Vector3().fromArray(points,90*3));
  up.copy(direction(layer,model,normal));
 }
 const opening=front.toArray();
 const offset=new Vector3();
 let phase=0;
 const reset=()=>{phase=0;};
 const electron=movingElectron?schematicMotion(model):null;
 function advance(camera,orbit,speed,dt) {
  const gain=speed(camera,orbit,opening,dt,reset);
  if(gain>0) {
   const seconds=Math.min(.05,Math.max(0,dt))*gain;
   offset.copy(camera.position).sub(orbit.target);
   if(cutaway) {
    // Keep both cut faces in sight instead of hiding them behind the shell.
    phase=(phase+seconds*Math.PI/16)%(2*Math.PI);
    const radius=offset.length();
    offset.copy(front).applyAxisAngle(up,Math.sin(phase)*Math.PI/7).multiplyScalar(radius);
   } else offset.applyAxisAngle(up,seconds*Math.PI/48);
   camera.position.copy(orbit.target).add(offset);
   electron?.(seconds);
  }
  orbit.update();
 }
 return {front,up,reset,advance};
}

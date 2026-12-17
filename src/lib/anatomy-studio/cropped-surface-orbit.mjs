// Limit the eye to the retained model-space side of an abstract crop, without
// changing orbit azimuth/radius. Clamp below-surface panning continuously as well.
export function guardCroppedSurfaceOrbit(cameraPosition,target,minimumY,azimuth=0) {
 const dy=Math.max(0,minimumY+.025-target.y);
 const r=Math.hypot(cameraPosition.x-target.x,cameraPosition.y-target.y,cameraPosition.z-target.z);
 if(!Number.isFinite(minimumY)||!Number.isFinite(r)||r<1e-8)return null;
 const targetY=target.y+dy;
 const eyeY=cameraPosition.y+dy;
 const maxPolarAngle=Math.acos(Math.max(-1,Math.min(1,(minimumY-targetY)/r)));
 if(eyeY>=minimumY&&!dy)return {maxPolarAngle};
 if(eyeY>=minimumY)return {maxPolarAngle,targetY,x:cameraPosition.x,y:eyeY,z:cameraPosition.z};
 const dx=cameraPosition.x-target.x,dz=cameraPosition.z-target.z;
 const before=Math.hypot(dx,dz), vertical=minimumY-targetY;
 const needed=Math.sqrt(Math.max(0,r*r-vertical*vertical));
 return {maxPolarAngle,targetY,x:target.x+needed*(before>1e-8?dx/before:Math.sin(azimuth)),
  y:minimumY,z:target.z+needed*(before>1e-8?dz/before:Math.cos(azimuth))};
}

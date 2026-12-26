const pins=[{"file":"hydrogen-1.v02.glb","sha256":"4a25a26eb3967604ffbd74fae320657144b7ceb21db22f787bf2f0acc057f730","bytes":3116620},{"file":"hydrogen-2.v01.glb","sha256":"7f2612c5f4afbe0fcaf4d1ea9ce1ce3806181cd002b7cc331fb1671ebba43346","bytes":2901096},{"file":"hydrogen-3.v01.glb","sha256":"faf810dcc10f755f4be03088c877513c54360b0b9e47552edc60721779cb94c1","bytes":2901640}];
const hydrogenMarkers=[
  ['schematicProton','proton'],
  ['schematicProton','schematicNeutron','proton','neutron'],
  ['schematicProton','schematicNeutron','schematicNeutron2','proton','neutron','neutron2']
];
// Display convention only. Scale offsets together with the markers, about the nucleus.
// The cloud and probability surface never enter this operation.
function comparisonPose(index,name,position,scale){
 if(name==='electron')return {position:[2.30,-.18,1.13],scale:[1,1,1]};
 const source=[1,.565,.515][index];
 if(!hydrogenMarkers[index]?.includes(name)||scale.some(x=>Math.abs(x-source)>1e-7))throw Error('Unexpected marker scale');
 return {position:position.map(x=>x*.515/source),scale:[.515,.515,.515]};
}
// Use only after the normal integrity checks, parseModel and atomicViews.
// Use a new, independent scene. Do not run schematicMotion or an animation mixer
// during comparison. Return to the normal motion handler only after restore().
export function beginHydrogenComparison(asset,scene){
 const index=pins.findIndex(p=>p.sha256===asset.sourceSHA256&&p.bytes===asset.byteBudget);
 const profile=asset.viewProfile?.atomicViews;
 if(index<0||profile?.sourceSHA256!==asset.sourceSHA256||profile.atom?.mass!==index+1||profile.atom?.key!=='NAS.ATOM.Z001.A00'+(index+1)+'.q0')throw Error('Unrecognized hydrogen asset');
 const changes=[...hydrogenMarkers[index],'electron'].map(name=>{
  const node=scene.getObjectByName(name);
  if(!node?.isMesh||node.parent?.name!==(name.startsWith('schematic')||name==='electron'?'bohr':'nucleus'))throw Error('Missing marker');
  const position=node.position.toArray(),scale=node.scale.toArray();
  return {node,position,scale,pose:comparisonPose(index,name,position,scale)};
 });
 function apply(project){
  for(const entry of changes){
    const {node}=entry,pose=project?entry.pose:entry;
    node.position.fromArray(pose.position);node.scale.fromArray(pose.scale);
    node.updateMatrix();
  }
  scene.updateMatrixWorld(true);
 }
 let active=true;
 apply(true);
 return {restore(){if(active){apply(false);active=false}}};
}

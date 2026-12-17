import * as T from 'three';
export const eyeNodeNames=Object.freeze({right:'Eye_R_Pivot',left:'Eye_L_Pivot'});
const ORIGIN_AXIS=new T.Vector3(0,1,0);
export function bindEyeNodes(root,names=eyeNodeNames){
  const found={left:[],right:[]};
  root.traverse(node=>{for(const side of Object.keys(found)) if(node.name===names[side]) found[side].push(node);});
  if(found.left.length!==1||found.right.length!==1||found.left[0]===found.right[0])throw Error('Expected two distinct, uniquely named eye-pivot nodes.');
  const left=found.left[0],right=found.right[0],neutral={left:left.quaternion.clone(),right:right.quaternion.clone()};
  const q=new T.Quaternion();
  return {left,right,setYaw({left:ly=0,right:ry=0}={}){
    left.quaternion.copy(neutral.left).multiply(q.setFromAxisAngle(ORIGIN_AXIS,ly));
    right.quaternion.copy(neutral.right).multiply(q.setFromAxisAngle(ORIGIN_AXIS,ry));
  }};
}
const mat=(color,roughness=.6)=>(new T.MeshStandardMaterial({color,roughness,metalness:0}));
const EYE_RADIUS=.42;
function iris(){
  const pos=[],col=[],indices=[];const steps=160,rings=18, outer=.178, inner=.062;
  const dark=new T.Color('#171410'),mid=new T.Color('#6a4a2d'),gold=new T.Color('#9b7850');
  for(let i=0;i<=rings;i++){
    const r=inner+(outer-inner)*i/rings, t=i/rings;
    for(let j=0;j<=steps;j++){
      const a=j/steps*2*Math.PI; const streak=(Math.sin(31*a+.56*Math.sin(7*a)+t*.4)+Math.sin(57*a+4*t)+.5*Math.sin(103*a-3*t))/2.5;
      const z=Math.sqrt(EYE_RADIUS*EYE_RADIUS-r*r)+.004;
      pos.push(r*Math.cos(a),r*Math.sin(a),z);
      const c=mid.clone().lerp(gold,.37+streak*.23).lerp(dark,Math.max(0,(t-.83)*5.1));
      if(t<.24)c.lerp(dark,(.24-t)*2.0*(.7+.3*streak));
      col.push(c.r,c.g,c.b);
      if(i<rings&&j<steps){const k=i*(steps+1)+j;indices.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setIndex(indices);g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.35,side:T.DoubleSide}));
}
function sockets(){
  const sh=new T.Shape();
  sh.moveTo(-1.29,-.34);sh.bezierCurveTo(-1.49,-.25,-1.45,.22,-1.22,.36);
  sh.bezierCurveTo(-.93,.59,.93,.59,1.22,.36);
  sh.bezierCurveTo(1.45,.22,1.49,-.25,1.29,-.34);
  sh.bezierCurveTo(.83,-.52,-.83,-.52,-1.29,-.34);
  const group=new T.Group();
  for(const side of ['right','left']){
    const center=side==='right'?-.655:.655;
    const x=v=>center+(side==='left'?-v:v);
    const eye=new T.Path();eye.moveTo(x(-.355),-.025);
    eye.bezierCurveTo(x(-.24),.15,x(.20),.23,x(.355),.004);
    eye.bezierCurveTo(x(.21),-.16,x(-.17),-.17,x(-.355),-.025);
    sh.holes.push(eye);
    const rimPoints=eye.getPoints(64).map(v=>new T.Vector3(v.x,v.y,.440));
    const rim=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rimPoints,true),100,.009,8,true),mat('#654139',.58));
    group.add(rim);
  }
  const mask=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.028,bevelEnabled:true,bevelSize:.021,bevelThickness:.014,bevelSegments:3,curveSegments:36}),mat('#664e43'));
  mask.position.z=.403; group.add(mask);
  return group;
}
function ball(side){
  const pivot=new T.Group();pivot.name=eyeNodeNames[side];
  const sclera=new T.Mesh(new T.SphereGeometry(EYE_RADIUS,64,40),mat('#f0e0d6',.36));sclera.name='Sclera';pivot.add(sclera);
  const colored=iris();colored.name='Iris';pivot.add(colored);
  const pupil=new T.Mesh(new T.CircleGeometry(.064,64),mat('#08090c',.26));pupil.name='Pupil';pupil.position.z=.422;pivot.add(pupil);
  const g=new T.SphereGeometry(.046,24,16);
  const glint=new T.Mesh(g,new T.MeshBasicMaterial({color:'#e8ded0',transparent:true,opacity:.78}));
  glint.name='Schematic specular reflection';glint.scale.set(1,.58,.115);glint.position.set(-.049,.057,.419);
  pivot.add(glint);
  return pivot;
}
export function createPlaceholderRig(){
  const head=new T.Group();head.name='NaS_Procedural_Orbit_Reference';
  head.add(sockets());
  for(const side of ['right','left']){
    const x=side==='right'?-.655:.655,eye=ball(side);
    eye.position.x=x;
    head.add(eye);
  }
  return head;
}

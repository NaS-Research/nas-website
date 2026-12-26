import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PerspectiveCamera,Vector3} from 'three';
import {OrbitControls} from 'three-stdlib';
import {atomicOrbit} from '../../src/lib/anatomy-studio/atomic-orbit.mjs';
import {atomicViews} from '../../src/lib/anatomy-studio/atomic-views.mjs';
import {watchFeaturedMotion} from '../../src/lib/anatomy-studio/featured-motion.mjs';
import {HYDROGEN_ONE as asset, HYDROGEN_TWO as deuterium} from '../../src/lib/anatomy-studio/hydrogen-1.mjs';
import {parseModel} from '../../src/lib/anatomy-studio/model-scene.mjs';

const glb=readFileSync(new URL('../../public'+asset.deliveryURL,import.meta.url));
assert.equal(createHash('sha256').update(glb).digest('hex'),asset.sourceSHA256);
const model=await parseModel(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),asset);
const layers=atomicViews(asset,model);
const electron=model.getObjectByName('electron');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);

function setup(layer,scene=model) {
 const view=atomicOrbit(scene,layer);
 const camera=new PerspectiveCamera(26,1,.001,100);
 const orbit=new OrbitControls(camera);
 orbit.enableDamping=true;
 camera.up.copy(view.up);
 orbit.target.set(.3,-.4,.1);
 camera.position.copy(orbit.target).addScaledVector(view.front,8);
 orbit.update();
 const offset=()=>camera.position.clone().sub(orbit.target);
 return {view,camera,orbit,offset};
}
function events() {
 const element=new EventTarget(),host=new EventTarget();
 element.ownerDocument=new EventTarget();
 let speed,now=0,pending,intersect;
 host.performance={now:()=>now};
 host.IntersectionObserver=class {
  constructor(fn){intersect=visible=>fn([{isIntersecting:visible}]);}
  observe(){} disconnect(){intersect=null;}
 };
 host.setTimeout=(fn,ms)=>{assert.ok(!pending);pending={fn,at:now+ms};return 1;};
 host.clearTimeout=()=>{pending=null;};
 const dispose=watchFeaturedMotion(element,s=>{speed=s;},host);
 function tick(ms){
  now+=ms;
  if(pending&&pending.at<=now){pending.fn();pending=null;}
 }
 const send=(node,type,id)=>node.dispatchEvent(Object.assign(new Event(type),{pointerId:id}));
 return {element,host,tick,intersect,send,dispose,get speed(){return speed;}};
}

test('The two 90% sections face the viewer equally and the seam is upright throughout a turn',()=>{
 const {view,camera,orbit,offset}=setup('iso90');
 const axis=new Vector3(-.295614138,.904203911,-.308265420);
 const center=new Vector3(.22727832,.37998945,.89663403);
 close(view.up.distanceTo(axis),0);
 close(view.front.distanceTo(center),0);
 let min=1,max=-1;
 for(let i=0;i<32*30;i++) {
  view.advance(camera,orbit,()=>1,1/30);
  const dir=offset().normalize();
  close(dir.dot(axis),0);
  const angle=Math.atan2(view.front.clone().cross(dir).dot(axis),dir.dot(view.front));
  min=Math.min(min,angle);max=Math.max(max,angle);
  assert.ok(Math.abs(angle)<Math.PI/6);
 }
 close(min,-Math.PI/7);close(max,Math.PI/7);close(offset().normalize().distanceTo(view.front),0);
});

test('Bohr retains its independent 12-second sample loop and authored projected inclination',()=>{
 const {view,camera,orbit,offset}=setup('bohr');
 close(view.up.distanceTo(new Vector3(0,.78950374,.61374575)),0);
 const start=electron.position.clone();
 for(let i=0;i<360;i++){
  view.advance(camera,orbit,()=>1,1/30);
  close(offset().normalize().dot(camera.up),.61374575);
  if(i===89)close(electron.position.distanceTo(new Vector3(0,2.052709723,1.595738949)),0);
 }
 close(electron.position.distanceTo(start),0);
 assert.ok(offset().angleTo(view.front)>.3);
});

for(const {id,label} of layers) test(label+' yields to gestures, recovers its angle, then resumes smoothly without losing zoom or pan',()=>{
 const {view,camera,orbit,offset}=setup(id);
 const initial=orbit.target.clone();
 const clock=events();
 function frame(){
  clock.tick(1000/60);
  if(clock.speed)view.advance(camera,orbit,clock.speed,1/60);
 }
 const run=n=>{for(let i=0;i<n;i++)frame();};
 clock.intersect(true);
 run(150);
 assert.ok(offset().angleTo(view.front)>.05);
 for(const pointer of [1,2]){
  clock.send(clock.element,'pointerdown',pointer);
  camera.position.copy(orbit.target).add(new Vector3(pointer,-3,-4).setLength(6));
  orbit.update();
  const dragged=camera.position.clone(),frozen=electron.position.clone();
  run(90);
  clock.send(clock.host,'pointerup',pointer);
  run(26);
  assert.ok(camera.position.equals(dragged));
  assert.ok(electron.position.equals(frozen));
  run(14);
  assert.ok(camera.position.distanceTo(dragged)>0);
 }
 let nearest=Infinity;
 for(let i=0;i<250;i++){
  const from=offset();
  frame();
  close(offset().length(),6);
  assert.ok(offset().angleTo(from)<.05);
  nearest=Math.min(nearest,offset().normalize().distanceTo(view.front));
 }
 close(nearest,0);
 assert.ok(offset().angleTo(view.front)>.04);
 assert.ok(orbit.target.equals(initial));
 clock.intersect(false);
 const hidden=camera.position.clone();
 run(100);
 assert.ok(camera.position.equals(hidden));
 clock.dispose();
});

test('Deuterium has four independently rotating views and a stationary Bohr marker',async()=>{
 const data=readFileSync(new URL('../../public'+deuterium.deliveryURL,import.meta.url));
 assert.equal(data.length,deuterium.bytes);
 assert.equal(createHash('sha256').update(data).digest('hex'),deuterium.sourceSHA256);
 const scene=await parseModel(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),deuterium);
 const views=atomicViews(deuterium,scene);
 assert.deepEqual(views.map(v=>v.id),['rho','iso90','bohr','nucleus']);
 assert.deepEqual(views[3].names,['proton','neutron']);
 const marker=scene.getObjectByName('electron'),start=marker.position.clone();
 for(const {id} of views){
  const {view,camera,orbit,offset}=setup(id,scene);
  close(view.up.length(),1);
  close(view.front.length(),1);
  if(id==='bohr')close(view.up.distanceTo(new Vector3(0,1,0)),0);
  for(let i=0;i<120;i++)view.advance(camera,orbit,()=>1,1/60);
  close(offset().length(),8);
  assert.ok(offset().angleTo(view.front)>.05);
  close(marker.position.distanceTo(start),0);
 }
 const track=scene.getObjectByName('bohr').userData;
 track.stationary=false;
 assert.throws(()=>atomicViews(deuterium,scene),/isotope/);
 track.stationary=true;
 track.centres[3]+=1;
 assert.throws(()=>atomicViews(deuterium,scene),/isotope/);
});

for(const isotope of [asset,deuterium])test(isotope.id+' uses its own Bohr colors, masses and readable electron marker only in Bohr view',async()=>{
 const b=readFileSync(new URL('../../public'+isotope.deliveryURL,import.meta.url));
 const scene=await parseModel(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),isotope);
 const views=atomicViews(isotope,scene);
 const {particles}=views.find(v=>v.id==='bohr');
 const expected=isotope===asset?['Proton','Electron']:['Proton','Neutron','Electron'];
 assert.deepEqual(particles.map(p=>p.name),expected);
 const colors={Proton:'#e1974f',Neutron:'#7499d7',Electron:'#35cbc2'};
 for(const entry of particles)assert.equal(entry.color,colors[entry.name]);
 for(const v of views.filter(v=>v.id!=='bohr')){
  assert.equal(v.particles,undefined);
  assert.equal(atomicOrbit(scene,v.id).fitMarkers,null);
 }
 const {view,camera}=setup('bohr',scene);
 const radius=name=>{
  const m=scene.getObjectByName(name);
  return m.geometry.boundingSphere.radius*m.scale.x;
 };
 const proton=scene.getObjectByName('schematicProton');
 const nuc=scene.getObjectByName('proton'),prior=nuc.scale.clone();
 const marker=scene.getObjectByName('electron'),position=marker.position.clone();
 view.fitMarkers(camera,4000);
 const ratio=()=>Math.pow(radius('schematicProton')/radius('electron'),3);
 close(ratio(),1836.152673426);
 if(isotope===deuterium)close(Math.pow(radius('schematicNeutron')/radius('schematicProton'),3),1.00137841946);
 for(const width of [320,390,1280]){
  const height=width===1280?576:488;
  camera.aspect=(width-(width===1280?50:144))/height;
  const tan=Math.tan(camera.fov*Math.PI/360);
  camera.position.set(0,0,2/Math.min(camera.aspect,1)/tan);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld(true);
  view.fitMarkers(camera,height);
  const depth=-marker.getWorldPosition(new Vector3()).applyMatrix4(camera.matrixWorldInverse).z;
  const px=radius('electron')*marker.parent.getWorldScale(new Vector3()).x*height/(tan*depth);
  assert.ok(px>5.999 && radius('electron')<radius(proton.name));
 }
 assert.ok(marker.position.equals(position));
 assert.ok(nuc.scale.equals(prior));
 view.fitMarkers(camera,4000);
 close(ratio(),1836.152673426);
});

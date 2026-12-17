import * as T from 'three';
import {clinicalCase} from './case.mjs';
import {setupMotionComparison} from './motion-compare.mjs';
import {createPlaceholderRig,bindEyeNodes} from './rig.mjs';
import {CYCLE_MS,STEPS,SLOW_END,START_PHASE,eyeYaw,phaseLabel,displacement} from './motion.mjs';

export function initMotionStudy(root){
const $=sel=>root.querySelector(sel);
root.dataset.sign=clinicalCase.id;
$('.definition').textContent=clinicalCase.definition;
const comparison=$('#comparison'), play=$('#play'),slow=$('#slow'),reset=$('#reset'),timeline=$('#timeline');
const preference=$('#preference'), right=$('#right-eye'),left=$('#left-eye');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const back=new URL(location.href);back.searchParams.delete('case');$('#back-directory').href=back.pathname+back.search;
const compare=setupMotionComparison(comparison,$('#layout'),$('#condition'),()=>paint());
let phase=START_PHASE,playing=false,slower=false,delta=0,frame=0,renderer=null;
const panels=[...comparison.querySelectorAll('.well')];
const scene=new T.Scene();
const camera=new T.OrthographicCamera(-1.5,1.5,.65,-.65,.1,20);
camera.position.set(0,.025,5);camera.lookAt(0,.025,0);
scene.add(new T.HemisphereLight('#e1e5ee','#776358',2.25));
const key=new T.DirectionalLight('#ffead7',3.15);key.position.set(-3,4,6);scene.add(key);
const fill=new T.DirectionalLight('#aabacc',1.05);fill.position.set(3,1,4);scene.add(fill);
const reference=createPlaceholderRig(), example=reference.clone(true);
scene.add(reference,example);
const fixed=bindEyeNodes(reference), bewegung=bindEyeNodes(example);
let observed=false,viewportWidth=0,viewportHeight=0,watcher=null;
try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
  renderer.domElement.setAttribute('aria-hidden','true');
  comparison.append(renderer.domElement);comparison.dataset.rendering='true';
  watcher=new ResizeObserver(()=>draw());watcher.observe(comparison);
  panels.forEach(panel=>watcher.observe(panel));observed=true;
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();comparison.dataset.rendering='false';renderer.domElement.style.visibility='hidden'});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{comparison.dataset.rendering='true';renderer.domElement.style.visibility='';draw()});
}catch{
  comparison.dataset.rendering='false';
}
const xs=t=>8+584*t,ys=v=>42-31*v;
const jerkTrace=Array.from({length:181},(_,i)=>{
  const t=i/180;return (i?'L':'M')+xs(t).toFixed(2)+' '+ys(displacement(t)).toFixed(2);
}).join(' ');
let lastTraceMode=null;

function draw(){
  const ysR=eyeYaw(phase,Number(right.value)),ysL=eyeYaw(phase,Number(left.value));
  fixed.setYaw();bewegung.setYaw({right:ysR,left:ysL});
  comparison.dataset.phase=String(phase);
  comparison.dataset.yawRight=String(ysR);
  comparison.dataset.yawLeft=String(ysL);
  if(!renderer||comparison.dataset.rendering!=='true')return;
  const area=comparison.getBoundingClientRect();
  if(!area.width||!area.height)return;
  if(area.width!==viewportWidth||area.height!==viewportHeight){
    renderer.setSize(area.width,area.height,false);viewportWidth=area.width;viewportHeight=area.height;
  }
  renderer.setScissorTest(false);renderer.clear();
  renderer.setScissorTest(true);
  for(const panel of panels){
    if(panel.closest('figure').hidden)continue;
    const rect=panel.getBoundingClientRect(),base=panel.dataset.scene==='normal';
    if(!rect.width||!rect.height)continue;
    const x=rect.left-area.left,y=area.bottom-rect.bottom;
    // Both panels share the same optics, stage, materials, framing, and lights.
    const ratio=rect.width/rect.height;
    const hh=Math.max(.64,1.46/ratio);
    camera.left=-hh*ratio;camera.right=hh*ratio;camera.top=hh;camera.bottom=-hh;
    camera.updateProjectionMatrix();
    reference.visible=base;example.visible=!base;
    renderer.setViewport(x,y,rect.width,rect.height);renderer.setScissor(x,y,rect.width,rect.height);
    renderer.render(scene,camera);
  }
}

function paint(){
  const steady=compare.layout==='single'&&compare.condition==='normal';
  const label=steady?'Typical · Steady fixation':phaseLabel(phase),pct=Math.round(phase*100),x=xs(phase).toFixed(2);
  if(steady!==lastTraceMode){
    $('#curve').setAttribute('d',steady?'M8 42H592':jerkTrace);
    $('#comparison-trace').setAttribute('aria-label',steady?'Typical eye position stays steady in the shared cycle.':'The schematic trace slopes slowly toward the patient’s left, then quickly toward their right.');
    lastTraceMode=steady;
  }
  if($('#phase').textContent!==label)$('#phase').textContent=label;
  timeline.value=Math.round(phase*STEPS);timeline.setAttribute('aria-valuetext',pct+'%, '+label);
  $('#percent').textContent=pct+'%';
  $('#cursor').setAttribute('x1',x);$('#cursor').setAttribute('x2',x);
  $('#sample').setAttribute('cx',x);$('#sample').setAttribute('cy',ys(steady?0:displacement(phase)).toFixed(2));
  draw();
}
function stop(){
  playing=false;cancelAnimationFrame(frame);delta=0;
  play.innerHTML='<span aria-hidden="true">▶</span> Play';
}
function animate(now){
  if(!playing)return;
  if(delta)phase=(phase+Math.min(now-delta,85)/(CYCLE_MS*(slower?2:1)))%1;
  delta=now;paint();frame=requestAnimationFrame(animate);
}
play.addEventListener('click',()=>{
  if(playing){stop();return}
  right.value=0;left.value=0;playing=true;delta=0;
  play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
  frame=requestAnimationFrame(animate);
});
slow.addEventListener('click',()=>{slower=!slower;slow.setAttribute('aria-pressed',String(slower));});
reset.addEventListener('click',()=>{stop();phase=START_PHASE;right.value=0;left.value=0;slower=false;slow.setAttribute('aria-pressed','false');paint();});
timeline.addEventListener('input',()=>{stop();right.value=0;left.value=0;phase=Number(timeline.value)/STEPS;paint();});
for(const input of [right,left])input.addEventListener('input',()=>{stop();draw();});
function updatePreference(){preference.hidden=!reduced.matches;if(reduced.matches)stop()}
reduced.addEventListener('change',updatePreference);updatePreference();
const visibilityChanged=()=>{if(document.hidden)stop();};
document.addEventListener('visibilitychange',visibilityChanged);
if(!observed)window.addEventListener('resize',draw);
paint();

return ()=>{
 stop();
 compare.destroy();
 watcher?.disconnect();
 reduced.removeEventListener('change',updatePreference);
 document.removeEventListener('visibilitychange',visibilityChanged);
 window.removeEventListener('resize',draw);
 if(renderer){
  const geometries=new Set(),materials=new Set();
  scene.traverse(object=>{
   if(object.geometry)geometries.add(object.geometry);
   for(const material of Array.isArray(object.material)?object.material:[object.material])if(material)materials.add(material);
  });
  for(const geometry of geometries)geometry.dispose();
  for(const material of materials)material.dispose();
  renderer.dispose();
  renderer.domElement.remove();
  delete comparison.dataset.rendering;
 }
};
}

import {blinkFrame, drawBlink, loadBlink} from './blink.mjs';
import {drawGaze, gazeSheets, FRAME_WIDTH as W} from './gaze-frames.mjs';
import {clinicalCase} from './case.mjs';
import {STEPS as COUNT, SLOW_END, CYCLE_MS, START_PHASE, YAW_DEGREES, phaseLabel, displacement} from './motion.mjs';

const wrap=t=>t-Math.floor(t);
const phaseAt=i=>wrap(START_PHASE+i/COUNT);
const degrees=Array.from({length:COUNT},(_,i)=>YAW_DEGREES*displacement(phaseAt(i)));
function withOffset(frame, offset){
  if(!offset)return frame;
  const target=degrees[frame]+offset;
  return degrees.reduce((best,v,i)=>Math.abs(v-target)<Math.abs(degrees[best]-target)?i:best,frame);
}
const xs=t=>408*t, ys=v=>58-48*v;
const driftEnd=xs(SLOW_END);
const quickPath=Array.from({length:49},(_,i)=>{
  const t=SLOW_END+(1-SLOW_END)*i/48;
  return (i?'L':'M')+xs(t).toFixed(2)+' '+ys(displacement(t)).toFixed(2);
}).join(' ');
const driftPath='M0 10L'+driftEnd+' 106';
const centerPath='M0 58H408';

export function initMotionStudy(root){
  const $=sel=>root.querySelector(sel);
  const portrait=$('#comparison'), canvas=$('#comparison canvas'), ctx=canvas.getContext('2d');
  const play=$('#play'), player=$('.eye-player'), timeline=$('#timeline'), condition=$('#condition');
  const right=$('#right-eye'), left=$('#left-eye'), loading=$('#motion-load');
  const head=$('.eye-playhead'), elapsed=$('#elapsed'), phaseText=$('#phase');
  const speeds=[...player.querySelectorAll('[data-speed]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const abort=new AbortController(), on=(el,event,handler)=>el.addEventListener(event,handler,{signal:abort.signal});
  const sheets=gazeSheets();
  const blinks={};
  let playhead=0;
  root.dataset.sign=clinicalCase.id;
  const back=new URL(location.href);
  back.searchParams.delete('case');
  $('#back-directory').href=back.pathname+back.search;
  let phase=START_PHASE, playing=false, speed=1, last=null, raf=0, painted='', previousMode;
  const steady=()=>condition.querySelector(':checked').value==='normal';
  const clear=()=>{left.value=right.value='0';};
  function paint(){
    const step=Math.round(phase*COUNT);
    const time=step/COUNT;
    const fixed=steady();
    const slot=fixed?0:Math.round(wrap(phase-START_PHASE)*COUNT)%COUNT;
    const sheet=blinks[fixed?'steady':'jerk'];
    const lid=playing&&sheet&&!reduced.matches?blinkFrame(Math.round(playhead)):-1;
    const key=[fixed,slot,right.value,left.value,step,lid].join('/');
    if(key===painted)return;
    painted=key;
    const r=withOffset(slot,Number(right.value)), l=withOffset(slot,Number(left.value));
    // Patient right appears on the left in an unmirrored frontal image.
    if(lid>=0)drawBlink(ctx,sheet,lid);
    else {
      drawGaze(ctx,sheets,r,0,W/2);
      drawGaze(ctx,sheets,l,W/2,W/2);
    }
    portrait.dataset.sample=String(slot);
    const manual=Boolean(+right.value||+left.value);
    const mode=manual?'manual':fixed?'steady':'jerk';
    if(previousMode!==mode){
      previousMode=mode;
      portrait.setAttribute('aria-label','Adult A facing you, '+(manual?'manual eye positioning':fixed?'steady gaze':'right-beating horizontal jerk nystagmus'));
      player.dataset.mode=mode;
      $('#drift-line').setAttribute('d',fixed?centerPath:driftPath);
      $('#return-line').setAttribute('d',fixed?'':quickPath);
      $('#trace-fill').setAttribute('d',(fixed?centerPath:driftPath+quickPath.replace(/^M/,'L'))+'V116H0Z');
      $('#comparison-trace').setAttribute('aria-label',fixed?'Steady eye position':'Slow drift toward the patient’s left and quick return toward their right');
    }
    const label=manual?'Manual position':fixed?'Steady gaze':phaseLabel(phaseAt(slot));
    if(phaseText.textContent!==label)phaseText.textContent=label;
    const segment=time>=SLOW_END&&step<COUNT?'return':'drift';
    if(player.dataset.phase!==segment)player.dataset.phase=segment;
    const seconds=(time*CYCLE_MS/1000).toFixed(2);
    elapsed.textContent=seconds;
    timeline.value=String(step);
    timeline.setAttribute('aria-valuetext',seconds+' seconds, '+label);
    head.style.left=time*100+'%';
    player.style.setProperty('--progress',head.style.left);
    head.style.setProperty('--point',ys(degrees[slot]/YAW_DEGREES)/116*100+'%');
  }
  function showPlayback(){
    const action=playing?'Pause':'Play';
    player.dataset.playing=String(playing);
    play.setAttribute('aria-label',action);play.title=action;
  }
  function stop(){
    const wasPlaying=playing;
    playing=false;cancelAnimationFrame(raf);last=null;showPlayback();
    if(wasPlaying&&!abort.signal.aborted)paint();
  }
  function animate(now){
    if(!playing)return;
    if(last!==null)playhead+=(now-last)*speed*COUNT/CYCLE_MS;
    phase=wrap(START_PHASE+playhead/COUNT);
    last=now;paint();raf=requestAnimationFrame(animate);
  }
  function start(){
    playhead=wrap(phase-START_PHASE)*COUNT;
    clear();playing=true;last=null;showPlayback();paint();raf=requestAnimationFrame(animate);
  }
  function seek(step){
    stop();clear();phase=step/COUNT;paint();
  }
  function setSpeed(rate){
    speed=rate;
    for(const button of speeds)button.setAttribute('aria-pressed',String(Number(button.dataset.speed)===speed));
  }
  on(play,'click',()=>playing?stop():start());
  on(condition,'change',()=>{clear();paint();});
  for(const button of speeds)on(button,'click',()=>setSpeed(Number(button.dataset.speed)));
  for(const button of player.querySelectorAll('[data-seek]'))on(button,'click',()=>seek(Number(button.dataset.seek)));
  on($('#reset'),'click',()=>{setSpeed(1);seek(START_PHASE*COUNT);});
  on($('#previous'),'click',()=>seek((Math.round(phase*COUNT)+COUNT-1)%COUNT));
  on($('#next'),'click',()=>seek((Math.round(phase*COUNT)+1)%COUNT));
  on(timeline,'input',()=>seek(Number(timeline.value)));
  // The native range covers the graph. Safari and Chromium use different thumb widths.
  function scrub(event){
    const rect=timeline.getBoundingClientRect();
    const distance=Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width));
    seek(Math.round(distance*COUNT));
  }
  on(timeline,'pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||timeline.disabled)return;
    event.preventDefault();timeline.focus({preventScroll:true});
    timeline.setPointerCapture(event.pointerId);scrub(event);
  });
  on(timeline,'pointermove',event=>{if(timeline.hasPointerCapture(event.pointerId))scrub(event);});
  on(timeline,'pointerup',event=>{if(timeline.hasPointerCapture(event.pointerId))scrub(event);});
  for(const input of [right,left])on(input,'input',()=>{stop();paint();});
  function preference(){$('#preference').hidden=!reduced.matches;if(reduced.matches)stop();}
  on(reduced,'change',preference);preference();
  on(document,'visibilitychange',()=>{if(document.hidden)stop();});
  Promise.all([$('.adult-portrait img'),...sheets].map(img=>img.decode())).then(()=>{
    if(abort.signal.aborted)return;
    for(const mode of ['jerk','steady'])loadBlink(mode).then(image=>{blinks[mode]=image;});
    paint();
    for(const control of [condition,timeline,right,left,...player.querySelectorAll('button')])control.disabled=false;
    loading.hidden=true;root.dataset.interactiveState='ready';
    if(!reduced.matches&&!document.hidden)start();
  }).catch(()=>{
    if(abort.signal.aborted)return;
    root.dataset.interactiveState='unavailable';
    loading.textContent='Eye movements could not load. Reload to try again.';
  });
  return ()=>{abort.abort();stop();};
}

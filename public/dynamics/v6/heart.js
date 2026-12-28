import {heartView} from './heart-model.js'
const stages=[
 {key:'sa',name:'SA node',label:'The impulse begins',copy:'Specialized cells in the sinoatrial (SA) node start a normal heartbeat. The node sits high in the right atrium, near the superior vena cava.',time:2400},
 {key:'atria',name:'Atria',label:'The upper chambers activate',copy:'Activation spreads through the muscle of both atria. The atria contract in response and help move blood into the ventricles.',time:2500},
 {key:'av',name:'AV delay',label:'A useful delay',copy:'The atrioventricular (AV) node slows conduction. This gives the ventricles time to finish filling before they contract.',time:3000},
 {key:'his',name:'His bundle',label:'Into the septum',copy:'The impulse moves from the AV node into the bundle of His. This conducting bundle enters the upper part of the wall between the ventricles.',time:2100},
 {key:'branches',name:'Branches',label:'Two routes in parallel',copy:'The bundle of His divides into right and left bundle branches. They carry the impulse along the septum toward both ventricles.',time:2300},
 {key:'purkinje',name:'Purkinje',label:'The ventricles activate',copy:'Purkinje fibers rapidly distribute activation beneath the inner lining of the ventricles. Ventricular muscle contracts in response, ejecting blood toward the lungs and body.',time:3100},
 {key:'recovery',name:'Recovery',label:'Ready for the next beat',copy:'As ventricular muscle recovers electrically and relaxes, the ventricles begin filling again. The next normal impulse starts at the SA node.',time:2500}
]
const questions=[
 ['Which structure normally starts the heartbeat?',0,'The SA node contains pacemaker cells high in the right atrium.','Look high in the right atrium.'],
 ['Where does the impulse slow to allow the ventricles to finish filling?',2,'The AV delay helps coordinate atrial and ventricular contraction.','Look between the atria and the bundle of His.'],
 ['Which structure divides into the right and left bundle branches?',3,'The bundle of His carries the impulse into the septum before it divides.','Find the short common segment above the split.'],
 ['Which network distributes activation to ventricular muscle?',5,'Purkinje fibers spread activation along the inner walls of both ventricles.','Look for the fine terminal branches.']
]
// A topological drawing, deliberately independent of the 3D cutaway.
// Right heart is on the viewer’s left. Parallel paths share a single clock.
const paths=[
 ['M106 54 l0 .1'],
 ['M106 54 Q98 83 120 110 T175 134','M106 54 Q140 17 207 42 Q257 54 266 95','M106 54 Q65 70 81 115','M106 54 Q148 63 159 90 T175 134','M106 54 Q176 45 230 104'],
 ['M175 134 l0 .1'],
 ['M175 134 Q182 154 190 182'],
 ['M190 182 C176 216 174 247 158 269','M190 182 C207 213 221 251 232 276'],
 ['M158 269 Q132 286 105 256 T65 183','M124 271 Q123 253 107 237 L102 217','M98 248 Q65 237 56 202','M158 269 Q139 261 144 236','M232 276 Q259 324 293 247 T305 180','M252 292 Q268 274 267 243 L276 222','M286 262 Q321 242 324 205','M232 276 L228 233 L235 218'],
 []
]
const positions=[[106,54],[257,76],[175,134],[190,182],[212,228],[290,255],[233,309]]
function schematic(){
 return `<svg viewBox="0 0 380 344" class="diagram" role="img" aria-labelledby="mapTitle mapText">
 <title id="mapTitle">Normal cardiac conduction, shown schematically</title>
 <desc id="mapText">The SA node in the right atrium activates both atria. The impulse slows at the AV node, enters the bundle of His, and divides into right and left bundle branches. The Purkinje network activates both ventricles.</desc>
 <defs><radialGradient id="atrium"><stop stop-color="#356780" stop-opacity=".38"/><stop offset="1" stop-color="#629ac1" stop-opacity=".07"/></radialGradient>
 <radialGradient id="ventricle"><stop stop-color="#a35047" stop-opacity=".32"/><stop offset="1" stop-color="#e07972" stop-opacity=".055"/></radialGradient>
 <filter id="soft" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5"/></filter></defs>
 <g fill="url(#atrium)" stroke="#82acca" stroke-opacity=".48" stroke-width="1.3">
 <path d="M81 27v17 C36 59 33 125 68 139 Q116 130 160 145 Q180 150 179 124 L173 75 Q165 31 116 35 L116 15 H81Z"/>
 <path d="M200 54 C245 19 310 43 326 89 Q335 128 295 138 Q244 120 208 144 Q185 151 190 107 Q190 71 200 54Z"/>
 </g>
 <g fill="url(#ventricle)" stroke="#ca827a" stroke-opacity=".53" stroke-width="1.5">
 <path d="M51 159 Q102 141 157 160 C179 180 151 264 181 301 Q117 306 68 246 Q37 203 51 159Z"/>
 <path d="M206 163 Q254 134 321 159 C350 207 310 307 240 321 Q210 317 200 279 Q180 208 206 163Z"/>
 </g>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
 ${paths.map((set,i)=>`<g data-wire="${i}">${set.map(d=>`<path class="rail" d="${d}"/><path class="charge" d="${d}" pathLength="1"/>`).join('')}</g>`).join('')}
 </g>
 <g fill="#f6d596" stroke="#251c1a" stroke-width="2"><circle cx="106" cy="54" r="7"/><circle cx="175" cy="134" r="7"/><circle cx="190" cy="182" r="4"/></g>
 <g class="spot" pointer-events="none"><circle r="18" fill="#ffcb75" filter="url(#soft)" opacity=".45"/><circle r="12" stroke="#ffe5b1" fill="none" stroke-width="1.5"/></g>
 <g class="mapWords">
 <text x="4" y="30">SA node</text><path d="M64 26L94 47"/>
 <text x="368" y="28" text-anchor="end">Atria</text><path d="M319 28L282 57"/>
 <text x="5" y="118">AV node</text><path d="M66 115L164 132"/>
 <text x="364" y="163" text-anchor="end">His bundle</text><path d="M282 158L194 166"/>
 <text x="4" y="326">Branches</text><path d="M75 320L155 303L204 230"/>
 <text x="376" y="328" text-anchor="end">Purkinje</text><path d="M309 312L297 267"/>
 </g></svg>`
}
export function start(){
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 $('#mount').innerHTML=`<main id="cardiac">
  <div class="cardiacHead"><div><div class="kicker">Heart · Cardiovascular system</div><h1>Cardiac conduction</h1></div>
   <p>Why don’t all four chambers squeeze at once? Follow the electrical signal through one normal heartbeat.</p>
  </div>
  <div class="study">
   <section class="anatomy"><h2>Internal cutaway</h2>
    <div class="heartFrame">
      <img src="/studio/anatomy/library-thumbnails/internal-heart-cutaway-84f791de84679e9a.webp" alt="Front of the internal heart cutaway" referrerpolicy="no-referrer">
      <canvas id="heart" tabindex="0" role="group" aria-label="Rotate heart cutaway" aria-describedby="orient"></canvas>
    </div>
    <div id="anatomyActions"><span id="orient">Loading anatomy…</span><button id="resetHeart" hidden>Recenter</button></div>
   </section>
   <section class="wiring"><h2>Electrical pathway</h2><span class="legend">Schematic</span>
    ${schematic()}
    <div class="transport"><button id="beat" type="button">Play one beat</button><span id="motionNote">Teaching pace</span></div>
   </section>
   <section class="learn">
    <div class="track" role="group" aria-label="Explore each phase"></div>
    <div id="explain" aria-live="polite" aria-atomic="true"></div>
    <section class="checkBeat"><button id="ask" aria-expanded="false" aria-controls="prompt">Test yourself</button>
    <div id="prompt" hidden aria-live="polite"></div></section>
   </section>
  </div>
  <p class="boundary">The diagram follows electrical activation. Blood flow and muscle movement are separate processes. The cutaway shows anatomy only.</p>
 </main>
 <dialog id="references" aria-labelledby="refTitle"><div class="row"><h2 id="refTitle">Sources &amp; scope</h2><button id="close" aria-label="Close sources" autofocus>Close</button></div>
 <div class="scroll">
 <p>The teaching diagram places the right side of the heart on your left. Lines show the order of conduction. The model has no segmented conduction fibers. The diagram does not measure tissue position, signal speed, contraction or an individual heart rhythm.</p>
 <ol id="reading">
 <li><a href="https://www.nhlbi.nih.gov/health/heart/heart-beats" target="_blank" rel="noreferrer">NHLBI · How the heart beats</a><span>Pacemaker cells, the AV delay, filling and contraction.</span></li>
 <li><a href="https://www.msdmanuals.com/professional/cardiovascular-disorders/overview-of-arrhythmias-and-conduction-disorders/overview-of-arrhythmias" target="_blank" rel="noreferrer">MSD Manual Professional · Cardiac conduction</a><span>Location of the nodes, bundle branches, Purkinje fibers and the sequence of ventricular activation.</span></li>
 <li><a href="https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia" target="_blank" rel="noreferrer">American Heart Association · Normal heartbeat</a><span>The relationship between the electrical system and pumping.</span></li>
 </ol>
 <p><a href="https://nasresearch.bio/institute/3d-studio?model=internal-heart-cutaway" target="_blank" rel="noreferrer">NaS 3D Studio · Heart — Internal Cutaway</a>. The static cutaway shows an illustrative heart. It does not depict a patient or simulate contraction.</p>
 <p class="small">Heart model by NaS Research using Tripo Studio. <a href="/dynamics/v6/three-LICENSE.txt" target="_blank" rel="noreferrer">Three.js license</a> · <a href="/dynamics/v6/meshopt-LICENSE.txt" target="_blank" rel="noreferrer">meshoptimizer license</a></p>
 </div></dialog>`
 const dialog=$('#references')
 $('#sources').onclick=()=>{pause();dialog.showModal()}
 $('#close').onclick=()=>dialog.close()
 const url=new URL(location.href)
 let index=Math.max(0,stages.findIndex(s=>s.key===url.searchParams.get('phase')))
 let playing=false,startTime=0,elapsed=0,frame=0,completed=false,question=-1,correct=false
 const track=$('.track'),explain=$('#explain'),beat=$('#beat'),challenge=$('#ask'),prompt=$('#prompt')
 const wires=$$('[data-wire]'),spot=$('.spot')
 track.innerHTML=stages.map((s,i)=>`<button data-step="${i}" aria-controls="explain"><span>${s.name}</span></button>`).join('')
 const tabs=$$('[data-step]')
 const trace=(fraction)=>{
  const t=Math.min(1,fraction*1.24)
  wires.forEach((wire,i)=>{
   wire.style.setProperty('--progress',i<index?'1':i===index?String(t):'0')
   wire.style.opacity=index===6?String(1-t*.74):i<index?'.74':'1'
  })
  spot.style.opacity=index===6?'0':'1'
  spot.setAttribute('transform','translate('+positions[index].join(' ')+')')
  if(index===2)spot.setAttribute('transform','translate(175 134) scale('+(1+.15*Math.sin(Math.PI*t))+')')
 }
 function controls(){
  beat.textContent=playing?'Pause':completed?'Replay beat':elapsed>0?'Resume':index?'Play from here':'Play one beat'
  $('#motionNote').textContent=reduce.matches?'Static steps':'Teaching pace'
 }
 function render(){
  const s=stages[index]
  tabs.forEach((el,i)=>{el.setAttribute('aria-pressed',String(index===i));el.dataset.past=String(i<index)})
  explain.innerHTML='<h2>'+s.label+'</h2><p>'+s.copy+'</p>'
  if(index)url.searchParams.set('phase',s.key);else url.searchParams.delete('phase')
  if(location.href!==url.href)history.replaceState(null,'',url)
  trace(playing&&!reduce.matches?0:1);controls()
 }
 function pause(){
  if(playing)elapsed=Math.max(0,Math.min(performance.now()-startTime,stages[index].time))
  playing=false;cancelAnimationFrame(frame);controls()
 }
 function tick(now){
  if(!playing)return
  let t=(now-startTime)/stages[index].time
  if(t>=1){
   if(index===stages.length-1){completed=true;elapsed=0;playing=false;trace(1);controls();return}
   index++;startTime=now;elapsed=0;t=0;render()
  }
  if(!reduce.matches)trace(t)
  frame=requestAnimationFrame(tick)
 }
 function resetPractice(){
  question=-1;correct=false;prompt.hidden=true;prompt.textContent=''
  challenge.textContent='Test yourself';challenge.setAttribute('aria-expanded','false')
 }
 beat.onclick=()=>{
  if(playing){pause();return}
  resetPractice()
  if(completed){index=0;elapsed=0;completed=false}
  playing=true;startTime=performance.now()-elapsed;render()
  if(!reduce.matches)trace(elapsed/stages[index].time)
  frame=requestAnimationFrame(tick)
 }
 tabs.forEach((el,i)=>{
  el.onclick=()=>{
   pause();elapsed=0;index=i;completed=i===6;render()
   if(question>=0&&!correct){
    const [q,answer,yes,hint]=questions[question]
    correct=answer===index
    prompt.textContent=correct?'Correct. '+yes:q+' '+hint
    challenge.textContent=correct?(question===questions.length-1?'Finish':'Next question'):'End practice'
   }
  }
  el.onkeydown=e=>{
   const n=({ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[e.key]
   if(n===undefined)return
   e.preventDefault();tabs[n].focus()
   if(question===-1)tabs[n].click()
  }
 })
 challenge.onclick=()=>{
  pause()
  if(question!==-1&&(!correct||question===questions.length-1)){resetPractice();return}
  correct=false;question++
  prompt.hidden=false;prompt.textContent=questions[question][0]+' Select a phase.'
  challenge.textContent='End practice';challenge.setAttribute('aria-expanded','true')
  tabs[0].focus({preventScroll:true})
  track.scrollIntoView({block:'center'})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 reduce.addEventListener('change',()=>{pause();trace(1);controls()})
 render()
 initModel()
}
async function initModel(){
 const frame=document.querySelector('.heartFrame'),canvas=document.querySelector('#heart')
 const reset=document.querySelector('#resetHeart'),caption=document.querySelector('#orient')
 const fallback=()=>{canvas.hidden=true;frame.dataset.ready='poster';reset.hidden=true;caption.textContent='Static preview · 3D unavailable'}
 try{
  const model=await heartView(canvas)
  let yaw=0,pitch=0,origin=null,pending=0
  function draw(){
   pending=0
   const {width,height}=frame.getBoundingClientRect()
   model.draw(width,height,Math.min(2,devicePixelRatio),yaw,pitch)
  }
  function move(x,y){
   yaw=Math.max(-Math.PI/6,Math.min(Math.PI/6,x))
   pitch=Math.max(-Math.PI/18,Math.min(Math.PI/18,y))
   if(!pending)pending=requestAnimationFrame(draw)
  }
  canvas.onpointerdown=e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);origin=[e.clientX,e.clientY,yaw,pitch]}}
  canvas.onpointermove=e=>{if(origin)move(origin[2]+(e.clientX-origin[0])*.006,origin[3]+(e.clientY-origin[1])*.005)}
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{origin=null}
  reset.onclick=()=>move(0,0)
  canvas.onkeydown=e=>{
   if(e.key==='Home')reset.click()
   else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))
    move(yaw+(e.key==='ArrowLeft'?-.1:e.key==='ArrowRight'?.1:0),pitch+(e.key==='ArrowUp'?-.05:e.key==='ArrowDown'?.05:0))
   else return
   e.preventDefault()
  }
  canvas.addEventListener('webglcontextlost',fallback)
  new ResizeObserver(()=>move(yaw,pitch)).observe(frame)
  draw();frame.dataset.ready='true';reset.hidden=false;caption.textContent=matchMedia('(max-width:700px)').matches?'Drag to rotate':'Drag or use arrow keys'
 }catch{fallback()}
}

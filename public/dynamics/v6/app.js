import {scene,validate} from './scene.js'
import {readMesh,brain,readExterior,surfaceTargets} from './brain.js'
validate(scene)
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={
 book:'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6ZM12 6V20',
 close:'M6 6L18 18M18 6L6 18',check:'M4 13L9 18L20 6',
 move:'M12 2V22M8 6L12 2L16 6M8 18L12 22L16 18M2 12H22M6 8L2 12L6 16M18 8L22 12L18 16',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',
 orbit:'M17 8C23 10 23 14 16 16S1 15 1 12Q1 9 6 8M7 13Q6 1 12 1T17 13M8 19Q12 27 16 19M2 7L6 8L5 12',
 reset:'M4 10A8 8 0 1 1 6 17M4 4V10H10',pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z',
 info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM12 11V17M12 7V7.5'
}
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(['check','pause'].includes(name)?2.6:1.6)+'"><path d="'+icons[name]+'"/></svg>'}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const nodes=Object.fromEntries(scene.nodes.map(n=>[n.id,n]))
const ref=$('#references')
$('#sources').onclick=()=>{ref.showModal();ref.scrollTop=0}
$('#close').onclick=()=>ref.close()
ref.onclick=e=>{if(e.target===ref&&!(e.clientX>=ref.getBoundingClientRect().left&&e.clientX<=ref.getBoundingClientRect().right&&e.clientY>=ref.getBoundingClientRect().top&&e.clientY<=ref.getBoundingClientRect().bottom))ref.close()}
$('#asset').href=scene.anatomy.source
$('#atelier').href=scene.exterior.source
for(const row of scene.references){
 const li=document.createElement('li'),link=document.createElement('a'),caption=document.createElement('span')
 link.href=row.url;link.target='_blank';link.rel='noreferrer';link.textContent=row.title
 caption.textContent=row.authors+' · '+row.note
 li.append(link,caption);$('#reading').append(li)
}
const query=new URL(location.href).searchParams
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const catalog=scene.layers
const pairs={
 overview:['mesocortical','nigrostriatal'],
 vta:['mesocortical','mesolimbic'],
 striatum:['mesolimbic','nigrostriatal']
}
let comparison=Object.hasOwn(pairs,query.get('compare'))?query.get('compare'):'overview'
const resolvePair=ids=>ids.map(id=>catalog.find(l=>l.id===id))
const selectedLayer=query.get('layer')
if(catalog.some(l=>l.id===selectedLayer)&&!pairs[comparison].includes(selectedLayer))
 comparison=selectedLayer==='mesolimbic'?'vta':'overview'
let all=pairs[comparison],layers=resolvePair(all)
const initialView=Object.hasOwn(scene.cameras,query.get('view'))?query.get('view'):'side'
const S={view:initialView,yaw:scene.cameras[initialView][0],pitch:scene.cameras[initialView][1],zoom:1,
  visible:new Set(all.includes(selectedLayer)?[selectedLayer]:all),selected:null,structure:null,cut:query.get("cut")==="1",opening:.66,opacity:.94,spin:false,playing:!reduce.matches,time:0}
let studioTips,exterior,mri,mriPromise,exteriorPromise,activeSource=''
const modelCanvas=$('#mesh')
const visible=n=>layers.some(l=>S.visible.has(l.id)&&(l.from===n||l.to===n))
const belongs=(id,l)=>l.to===id||l.from===id
const activeFor=id=>layers.filter(l=>S.visible.has(l.id)&&belongs(id,l))
const layerOf=id=>activeFor(id)[0]||catalog.find(l=>belongs(id,l))
const partNode=id=>id==='Left-Accumbens-area'?'nac':'str'
const partSelected=id=>!!S.structure&&partNode(S.structure)===id
const nodeColor=id=>partSelected(id)&&id==='str'?(S.structure==='Left-Putamen'?'#ff8552':'#ffce67'):activeFor(id).length>1?'#f7e9d6':layerOf(id).color
const nodeMuted=id=>activeFor(id).every(isMuted)
const press=(el,value)=>el.setAttribute('aria-pressed',String(value))
const intro=$('#detail').innerHTML
const compareText={
 overview:intro,
 vta:'<h2>One origin, two targets</h2><p>Follow the two routes from the ventral tegmental area (VTA). Blue reaches the prefrontal cortex. Rose reaches the nucleus accumbens, deep in the ventral striatum.</p>',
 striatum:'<h2>Ventral or dorsal?</h2><p>The rose path reaches the nucleus accumbens below the dorsal striatum. Follow the gold path back to the substantia nigra. Both projections can influence behavior.</p>'
}
const cutText={
 overview:'<h2>Inside the brain</h2><p>Select the caudate or putamen to isolate it. Switch to Striatum to see how the accumbens sits below them.</p>',
 vta:'<h2>Two destinations</h2><p>Blue reaches the cortex. Rose reaches the nucleus accumbens. The shared VTA marker represents a region with different populations of neurons.</p>',
 striatum:'<h2>Ventral and dorsal</h2><p>Find the rose accumbens below the gold caudate and coral putamen. Select a structure to isolate it, then select it again to compare all three.</p>'
}
const prompts={
 overview:[
  ['pfc','Select the cortical target of the mesocortical pathway.','The prefrontal cortex receives dopamine projections from the VTA.','Follow blue toward the front of the cortex.'],
  ['snc','Find the origin of the nigrostriatal pathway.','The substantia nigra pars compacta projects to the dorsal striatum.','Follow gold back to the hollow midbrain marker.']
 ],
 vta:[
  ['nac','Which VTA target is part of the ventral striatum? Select its label.','The nucleus accumbens is a ventral striatal target. In rats, activating VTA neurons projecting to its core made a paired cue attractive.','Look for a deep target below the cortex.'],
  ['pfc','Which target did researchers study when mice changed a learned strategy?','Stimulation of the prefrontal projection influenced whether mice retained a strategy or changed it.','Trace blue to the outer surface.']
 ],
 striatum:[
  ['vta','Select the midbrain origin of the rose projection to the accumbens.','The VTA projects to the accumbens. Projections from nearby midbrain regions can overlap.','Start at the accumbens and trace back to the hollow circle.'],
  ['str','Which target receives the gold projection from the SNc?','The dorsal striatum receives input from the substantia nigra pars compacta. In rats, a paired cue increased movement without the same cue approach seen for the accumbens core.','The target includes dorsal parts of the caudate and putamen.']
 ]
}
let round=-1,answer=''
function practice(){
 const btn=$('#challenge'),task=$('#task'),q=prompts[comparison][round]
 const done=!!q&&answer===q[0]
 $('#practice').hidden=S.visible.size!==2
 $('#practice').dataset.success=String(done)
 btn.textContent=!q?'Test yourself':done?(round===0?'Second question':'Finish'):'End practice'
 btn.setAttribute('aria-expanded',String(!!q))
 task.hidden=!q
 $('#inspection').classList.toggle('asking',!!q)
 const message=q?(done?'Correct. '+q[2]:(round+1)+' / 2 · '+q[1]+(answer?' Try again. '+q[3]:'')):''
 if(task.textContent!==message)task.textContent=message
}
$('#challenge').onclick=()=>{
 const q=prompts[comparison][round]
 round=round===-1?0:round===0&&answer===q[0]?1:-1
 answer='';S.selected=S.structure=null;update()
 if(round!==-1){
  const first=scene.nodes.find(n=>visible(n.id))
  tags[first.id].focus({preventScroll:true})
  container.scrollIntoView({block:mobile.matches?'start':'center'})
 }
}
function grade(id){
 if(round!==-1&&answer!==prompts[comparison][round][0])answer=id
}
const container=$('#viewport'),drag=$('#drag'),canvas=$('#drawing'),g=canvas.getContext('2d')
const tags={},links={},markers={}
function select(id){
 if(id)grade(id)
 S.structure=null
 S.selected=id===S.selected?null:id
 update()
}
for(const n of scene.nodes){
 const tag=document.createElement('button'),marker=document.createElement('span')
 tag.className='tag '+n.role.toLowerCase();tag.textContent=n.short;tag.style.setProperty('--c',layerOf(n.id).color)
 tag.setAttribute('aria-label',n.name+' · '+n.role);tag.setAttribute('aria-controls','detail')
 tag.title=n.name
 marker.className='node';marker.setAttribute('aria-hidden','true');marker.title=n.name
 tag.onclick=()=>select(n.id);marker.onclick=e=>{
  const p=container.getBoundingClientRect();const x=e.clientX-p.left,y=e.clientY-p.top
  const distance=a=>Math.hypot(markers[a.id]._x-x,markers[a.id]._y-y)
  const closest=scene.nodes.filter(a=>visible(a.id)).sort((a,b)=>distance(a)-distance(b))[0];if(closest)select(closest.id)
 }
 $('#labels').append(marker,tag);tags[n.id]=tag;markers[n.id]=marker
}
for(const l of catalog){
 const el=document.createElement('div');el.className='layer';el.style.setProperty('--c',l.color)
 el.innerHTML='<div class="row"><button class="toggle" role="checkbox"><span class="check"><i>'+icon('check')+'</i></span>'+l.name+'</button></div><div class="route"><span>'+nodes[l.from].name+'</span><span>'+nodes[l.to].name+'</span></div><button class="solo">Isolate</button>'
 const toggle=el.querySelector('.toggle'),solo=el.querySelector('.solo')
 toggle.onclick=()=>{if(S.visible.has(l.id))S.visible.delete(l.id);else S.visible.add(l.id);update()}
 solo.onclick=()=>{S.visible=new Set(S.visible.size===1&&S.visible.has(l.id)?all:[l.id]);update()}
 links[l.id]={el,toggle,solo}
}
function installPair(){
 $('#layers').replaceChildren(...layers.map(l=>links[l.id].el))
 $$('[data-pair]').forEach(b=>press(b,b.dataset.pair===comparison))
}
installPair()
$$('[data-pair]').forEach(b=>b.onclick=()=>{
 if(b.dataset.pair===comparison)return
 comparison=b.dataset.pair;all=pairs[comparison];layers=resolvePair(all)
 S.selected=S.structure=null;S.visible=new Set(all);round=-1;answer=''
 installPair();update()
})
const mobile=matchMedia('(max-width:800px)')
function reportSlot(){
 const info=$('#inspection')
 if(mobile.matches&&(S.selected||S.cut||round!==-1)){if(info.parentElement!==$('.stage'))$('.stage').append(info)}
 else if(info.parentElement!==$('.tray'))$('.tray').insertBefore(info,$('.settings'))
}
function layout(){
 const opening=$('#openingControl'),inspection=$('#inspection')
 if(mobile.matches)$('.stageHead').append($('#pairs'))
 else $('.modes').insertBefore($('#pairs'),$('#layers'))
 if(mobile.matches)inspection.append(opening)
 else $('.settings').insertBefore(opening,$('#play').parentElement)
 reportSlot();
 for(const {el,solo} of Object.values(links))(mobile.matches?el:el.querySelector('.row')).append(solo)
}
layout();mobile.addEventListener('change',layout)
$('#both').onclick=()=>{S.visible=new Set(all);update()}
$('#deselect').onclick=()=>{const id=S.selected;select(null);tags[id]?.focus({preventScroll:true})}
function stopSpin(){S.spin=false;press($('#spin'),false)}
function setCamera(view){
 stopSpin();S.view=view;[S.yaw,S.pitch]=scene.cameras[view];S.zoom=1;update()
}
$$('[data-view]').forEach(b=>b.onclick=()=>setCamera(b.dataset.view))
$('#cut').onclick=()=>{S.structure=null;S.cut=!S.cut;update();load()}
const partFocus={
 'Left-Accumbens-area':{label:'Left accumbens',note:'This rose structure is the left nucleus accumbens in the ventral striatum. This MRI does not resolve its core and shell.',point:nodes.nac.position},
 'Left-Caudate':{label:'Left caudate',note:'Follow the curved gold structure. The putamen is hidden to show the caudate more clearly.',point:scene.nodes.find(n=>n.id==='str').position,range:[0,11]},
 'Left-Putamen':{label:'Left putamen',note:'This part of the striatum lies farther from the midline than the caudate. Rotate to the front to see its position.',point:scene.targets.str[12],range:[11,21]}
}
$$('[data-part]').forEach(b=>b.onclick=()=>{
 S.selected=null
 grade(partNode(b.dataset.part))
 S.structure=S.structure===b.dataset.part?null:b.dataset.part
 update()
})
$('#opening').oninput=e=>{S.opening=Number(e.target.value)/100;paint(true)}
$('#reset').onclick=()=>{S.cut=false;S.structure=null;S.opacity=.94;S.opening=.66;$('#opening').value='66';$('#opacity').value='94';setCamera('side');load()}
$('#opacity').oninput=e=>{
 const old=S.opacity
 S.opacity=Number(e.target.value)/100
 // During a spin the mesh already contains this pose. A slider event can
 // update the displayed opacity without enqueuing a duplicate WebGL draw.
 if(S.spin&&old>0&&anatomy){
   modelCanvas.style.opacity=S.opacity
   paint(false,true)
 }else paint(true)
}
$('#play').onclick=()=>{S.playing=!S.playing;update()}
$('#spin').onclick=()=>{S.spin=!S.spin;if(S.spin)S.view=null;update()}
reduce.addEventListener('change',()=>{if(reduce.matches){S.playing=false;S.spin=false;update()}})
const clamp=(x,m,M)=>Math.min(M,Math.max(m,x))
function zoom(z){S.zoom=clamp(z,.63,1.65);update()}
$('#in').onclick=()=>zoom(S.zoom*1.16)
$('#out').onclick=()=>zoom(S.zoom/1.16)
function update(){
 if(S.selected&&!visible(S.selected))S.selected=null
 const showParts=activeSource==='cutaway'&&S.cut&&anatomy?.mode==='webgl'&&(S.visible.has('nigrostriatal')||S.visible.has('mesolimbic'))
 if(!showParts||(S.structure&&!visible(partNode(S.structure))))S.structure=null
 if(S.visible.size!==2){round=-1;answer=''}
 practice()
 const focus=partFocus[S.structure]
 $('#nuclei').hidden=!showParts
 $$('[data-part]').forEach(b=>{b.hidden=!visible(partNode(b.dataset.part));press(b,b.dataset.part===S.structure)})
 for(const l of layers){
   const {el,toggle,solo}=links[l.id],on=S.visible.has(l.id),only=on&&S.visible.size===1
   toggle.setAttribute('aria-checked',String(on));el.dataset.visible=String(on);press(solo,only)
   solo.textContent=only?'Compare':'Isolate';solo.setAttribute('aria-label',only?'Compare both pathways':'Isolate '+l.name.toLowerCase()+' pathway')
 }
 $('#both').disabled=S.visible.size===layers.length
 $('#play').disabled=!S.visible.size
 press($('#cut'),S.cut);press($('#spin'),S.spin);press($('#play'),S.playing)
 $('#play i').innerHTML=icon(S.playing?'pause':'play')
 $('#play span').textContent=S.playing?'Pause':'Play'
 $('#in').disabled=S.zoom>=1.65;$('#out').disabled=S.zoom<=.63
 $$('[data-view]').forEach(b=>press(b,S.view===b.dataset.view))
 const n=nodes[S.selected],single=S.visible.size===1&&layers.find(l=>S.visible.has(l.id))
 $('#deselect').hidden=!n
 $('#type').textContent=focus?(partSelected('nac')?'MRI · Ventral striatum':'MRI · Dorsal striatum'):n?activeFor(n.id).length>1?'Shared origin':layerOf(n.id).name+' · '+n.role:single?'Isolated pathway':S.cut?'Cutaway':'Explore'
 $('#type').style.color=n?nodeColor(n.id):single?single.color:''
 reportSlot();const body=focus?'<h2>'+focus.label+'</h2><p>'+focus.note+'</p>':n?'<h2>'+n.name+'</h2><p>'+n.note+'</p>':single?'<h2>'+single.purpose+'</h2><p>'+nodes[single.to].note+'</p>':showParts?cutText[comparison]:S.visible.size?compareText[comparison]:'<h2>Brain surface</h2><p>Select a pathway to see its origin and destination, or show both to compare them.</p>'
 if($('#detail').innerHTML!==body)$('#detail').innerHTML=body
 for(const node of scene.nodes){
  const tag=tags[node.id]
  tag.dataset.muted=String(nodeMuted(node.id))
  tag.style.setProperty('--c',nodeColor(node.id))
  tag.textContent=partSelected(node.id)?focus.label:node.short
  tag.setAttribute('aria-label',(partSelected(node.id)?focus.label:node.name)+' · '+node.role)
  press(tag,node.id===S.selected);tag.hidden=markers[node.id].hidden=!visible(node.id)
  tag._w=tag.offsetWidth;tag._h=tag.offsetHeight
 }
 const url=new URL(location.href)
 if(comparison==='overview')url.searchParams.delete('compare');else url.searchParams.set('compare',comparison)
 if(single)url.searchParams.set('layer',single.id);else url.searchParams.delete('layer')
 if(S.view&&S.view!=='side')url.searchParams.set('view',S.view);else url.searchParams.delete('view')
 if(S.cut)url.searchParams.set('cut','1');else url.searchParams.delete('cut')
 if(url.href!==location.href)history.replaceState(null,'',url)
 paint(true);schedule()
}
const fingers=new Map()
function rotate(dx,dy){
 stopSpin()
 S.yaw+=dx;S.pitch=clamp(S.pitch+dy,-Math.PI/2,Math.PI/2)
 S.view=null;$$('[data-view]').forEach(b=>press(b,false));paint(true)
}
drag.onpointerdown=e=>{
 if(e.button!==0)return
 stopSpin();drag.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
}
drag.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return
 const a=[e.clientX,e.clientY]
 if(fingers.size===1)rotate((a[0]-old[0])*3.7/Math.max(280,container.clientWidth),(a[1]-old[1])*3/container.clientHeight)
 else if(fingers.size===2){
  const second=[...fingers.values()].find(v=>v!==old)
  const dist=p=>Math.max(1,Math.hypot(p[0]-second[0],p[1]-second[1]))
  zoom(S.zoom*dist(a)/dist(old))
 }
 fingers.set(e.pointerId,a)
}
drag.onlostpointercapture=drag.onpointerup=drag.onpointercancel=e=>fingers.delete(e.pointerId)
drag.onkeydown=e=>{
 const pair={ArrowRight:[.16,0],ArrowLeft:[-.16,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]}[e.key]
 if(pair)rotate(...pair)
 else if(e.key==='Home')setCamera('side')
 else if(e.key==='+'||e.key==='=')zoom(S.zoom*1.16)
 else if(e.key==='-')zoom(S.zoom/1.16)
 else return
 e.preventDefault()
}

let anatomy,box,frame=0,prev=0,inView=true
function resize(){
 const w=container.clientWidth,h=container.clientHeight,dpr=Math.min(devicePixelRatio,2)
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 g.setTransform(dpr,0,0,dpr,0,0)
 box={w,h,dpr};paint(true)
}
function project({yaw,pitch,r,cx,cy}){
 const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
 return ([x,y,z])=>[cx+r*(a*x+b*z),cy-r*(c*y-d*(a*z-b*x))]
}
function glow(x,y,size,color,amount){
 const gradient=g.createRadialGradient(x,y,0,x,y,size)
 gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00')
 g.globalAlpha=amount;g.fillStyle=gradient;g.fillRect(x-size,y-size,size*2,size*2);g.globalAlpha=1
}
function dot(x,y,size,color){g.fillStyle=color;g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.fill()}
function cubic(points,t){
 const u=1-t
 return [0,1].map(j=>u*u*u*points[0][j]+3*u*u*t*points[1][j]+3*u*t*t*points[2][j]+t*t*t*points[3][j])
}
function anchor(n){return activeSource==='studio'&&n.id==='pfc'?studioTips[0]:partSelected(n.id)?partFocus[S.structure].point:n.position}
function isMuted(layer){
 return S.structure?layer.to!==partNode(S.structure):!!S.selected&&!belongs(S.selected,layer)
}
// Cache the static, depth-sorted traces independently of their moving highlights.
// The 3D control points and end samples are schematic. No measured fibers are implied.
const traces=document.createElement('canvas'),ink=traces.getContext('2d')
let pulses=[]
function buildFibers(p,r,pose){
 const {w,h,dpr,yaw,pitch,opacity,cut,orbit}=pose
 if(traces.width!==canvas.width||traces.height!==canvas.height){
   traces.width=canvas.width;traces.height=canvas.height
   ink.setTransform(dpr,0,0,dpr,0,0)
 }
 ink.clearRect(0,0,w,h)
 ink.lineCap='round';ink.lineJoin='round'
 pulses=[]
 const strokes=[],bundles=[],a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch)
 function screen(xyz){
  const [x,y,z]=xyz
  return [...p(xyz),y*c+(z*b-x*a)*d]
 }
 function path(points){ink.beginPath();ink.moveTo(points[0][0],points[0][1]);for(const [x,y]of points.slice(1))ink.lineTo(x,y)}
 const scale=clamp(r/266,.72,1.42)
 for(const layer of layers){
  if(!S.visible.has(layer.id))continue
  const from=nodes[layer.from].position,to=anchor(nodes[layer.to]),blue=layer.to==='pfc',pink=layer.to==='nac'
  const muted=isMuted(layer),focused=!muted&&(S.selected||S.structure||S.visible.size===1)
  const weight=muted?.19:focused?1.15:1
  const color=layer.color,accent=blue?'#d0faff':pink?'#ffe1f5':'#fff1c9',shade=blue?'#082634':pink?'#491430':'#3c1c12'
  const endpoints=blue&&activeSource==='studio'?studioTips.slice(1):scene.targets[layer.to]
  const tips=layer.to==='str'&&partSelected('str')?endpoints.slice(...partFocus[S.structure].range):endpoints
  // Keep the cortical bundle clear of the deep target in the shared-origin lesson.
  const sweep=blue&&comparison==='vta'?scene.sharedOriginCurve:layer.path,spread=layer.spread
  const bundle=[]
  for(let i=-1;i<tips.length;i++){
   if(w<500&&i>=0&&tips.length>15&&i%3===0)continue
   const main=i===-1,tip=main?to:tips[i]
   const t=(i+1)*2.4,f=main?0:Math.sqrt((i+1)/tips.length)
   const fan=[Math.cos(t)*f,Math.sin(t)*f,Math.cos(2*t)*f]
   const offset=(point,k,u)=>point.map((v,j)=>v+fan[j]*k*spread[j]+u*(tip[j]-nodes[layer.to].position[j]))
   const points=[offset(from,.066,0),offset(sweep[0],.185,.055),offset(sweep[1],.25,.54),tip].map(screen)
   const line=[]
   const steps=orbit?12:24
   for(let j=0;j<=steps;j++){
    const u=j/steps,v=1-u
    const pt=[0,1,2].map(k=>v*v*v*points[0][k]+3*v*v*u*points[1][k]+3*v*u*u*points[2][k]+u*u*u*points[3][k])
    line.push(pt)
    if(j===0)continue
    const prev=line[j-1],z=(prev[2]+pt[2])*.5
    const light=clamp(.71+.51*z,.35,1.06)
    const veil=1-(cut?.08:.22)*opacity*(1-clamp(z,.0,.8))
    const alpha=(main?1.12:.39+.4*u)*weight*light*veil
    const width=(main?2.3:(1.2+.31*f)*(1-.37*u))*scale*(focused?1.08:1)
    strokes.push({prev,pt,z,width,alpha,main,color,accent,shade})
   }
   if(!muted&&(main||i===Math.floor(tips.length*.28)||i===Math.floor(tips.length*.74))){
    pulses.push({points,color,main,delay:(blue?0:.18)+(main?0:i<tips.length/2?.32:.67),scale})
   }
   bundle.push(line)
  }
  bundles.push({main:bundle[0],weight,color,shade,muted,accent})
 }
 // Contrast behind the bundle preserves its shape even over bright gyri.
 for(const {main,weight,color,muted}of bundles){
  if(muted)continue
  path(main)
  ink.save();ink.shadowColor='#051119';ink.shadowBlur=14*scale
  ink.strokeStyle='#07121b';ink.globalAlpha=.35*weight;ink.lineWidth=11*scale;ink.stroke()
  ink.shadowColor=color;ink.shadowBlur=8*scale
  ink.globalAlpha=.45*weight;ink.strokeStyle=color;ink.lineWidth=5.5*scale;ink.stroke()
  ink.restore()
 }
 strokes.sort((x,y)=>x.z-y.z)
 for(const {prev,pt,width,alpha,main,shade}of strokes){
   ink.beginPath();ink.moveTo(prev[0],prev[1]);ink.lineTo(pt[0],pt[1])
   ink.globalAlpha=alpha*(main?.4:.19);ink.lineWidth=width+(main?2.4:1.2)*scale;ink.strokeStyle=shade;ink.stroke()
 }
 for(const {prev,pt,width,alpha,main,color,accent,shade}of strokes){
   ink.beginPath();ink.moveTo(prev[0],prev[1]);ink.lineTo(pt[0],pt[1])
   ink.globalAlpha=Math.min(1,alpha*1.13);ink.lineWidth=width;ink.strokeStyle=color;ink.stroke()
   if(main){ink.globalAlpha=Math.min(1,alpha);ink.lineWidth=width*.62;ink.strokeStyle=accent;ink.stroke()}
 }
 ink.globalAlpha=1
 for(const {main,weight,muted,accent}of bundles){
   if(muted)continue
   const mid=(main.length-1)/2,a=main[mid-1],b=main[mid+1]
   ink.save();ink.translate(b[0],b[1]);ink.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
   ink.scale(scale,scale);ink.beginPath();ink.moveTo(-5,-3.4);ink.lineTo(2,0);ink.lineTo(-5,3.4)
   ink.lineWidth=3;ink.strokeStyle='#12212aa6';ink.stroke()
   ink.lineWidth=1.7;ink.strokeStyle=accent;ink.stroke();ink.restore()
 }
}
function paintFibers(){
 g.drawImage(traces,0,0,box.w,box.h)
 if(!S.playing)return
 for(const {points,main,delay,color,scale} of pulses){
   const phase=(S.time/4.1+delay)%1
   const [x,y]=cubic(points,phase)
   glow(x,y,scale*(main?11:6),color,main?.75:.48)
   dot(x,y,scale*(main?2.5:1.45),'#fffffa')
 }
}

function slots(p){
 const positions={}
 const pair=(a,b,top)=>{
   const x=p(anchor(nodes[a]))[0],y=p(anchor(nodes[b]))[0]
   const reversed=x>y
   positions[a]=[!reversed,top]
   positions[b]=[reversed,top]
 }
 const mid=(a,b)=>p(anchor(nodes[a]))[1]+p(anchor(nodes[b]))[1]
 const [l,r]=layers
 const targetsAbove=mid(l.to,r.to)<=mid(l.from,r.from)
 pair(l.to,r.to,targetsAbove)
 if(l.from!==r.from)pair(l.from,r.from,!targetsAbove)
 else positions[l.from]=[p(anchor(nodes[l.from]))[0]<box.w/2,!targetsAbove]
 return positions
}
function paint(modelChanged=false,layerChanged=false){
 if(!box)return
 const {w,h,dpr}=box
 if(w<1||h<1)return
 const r=Math.min(w*.457,h*(activeSource==='studio'?.506:.515))*S.zoom,cx=w*.5,cy=h*.50
 const pose={...box,r,cx,cy,orbit:S.spin,structure:S.structure,opening:S.opening,yaw:S.yaw,pitch:S.pitch,opacity:S.opacity,blue:S.visible.has('mesocortical'),pink:S.visible.has('mesolimbic'),orange:S.visible.has('nigrostriatal'),cut:activeSource==='cutaway',selection:S.selected}
 if(modelChanged&&anatomy)anatomy.paint(pose)
 const p=project(pose)
 g.clearRect(0,0,w,h);g.lineCap='round';g.lineJoin='round'
 if(modelChanged||layerChanged)buildFibers(p,r,pose)
 paintFibers()
 const labels=slots(p)
 const placed=[]
 for(const n of scene.nodes){
   if(!visible(n.id))continue
   const tag=tags[n.id],marker=markers[n.id],[x,y]=p(anchor(n))
   const [left,up]=labels[n.id],sel=n.id===S.selected||partSelected(n.id),muted=nodeMuted(n.id)
   const tw=tag._w,th=tag._h,pad=w<500?7:23
   const tx=left?Math.max(pad,cx-r*1.07-tw*.65):Math.min(w-pad-tw,cx+r*1.07-tw*.35)
   const ty=w<500?(up?pad:h-pad-th):clamp(cy+(up?-.69:.62)*r-th*.5,pad,h-pad-th)
   tag.style.transform='translate('+Math.round(tx)+'px,'+Math.round(ty)+'px)'
  const color=nodeColor(n.id)
   const tip=left?tx+tw:tx,lineY=ty+th/2
   const buried=n.id!=='pfc'&&(!pose.cut||n.role==='Origin')
   g.save();g.strokeStyle=color;g.globalAlpha=sel?.95:muted?.28:.68;g.lineWidth=sel?1.45:.94
   const elbow=tip+(left?1:-1)*Math.min(21,w*.025)
   const leg=(a,b,c,d,dash=false)=>{
    g.setLineDash(dash?[2,3]:[])
    g.beginPath();g.moveTo(a,b);g.lineTo(c,d)
    g.save();g.strokeStyle='#081219b8';g.lineWidth+=1.15;g.stroke();g.restore();g.stroke()
   }
   leg(tip,lineY,elbow,lineY)
   const frac=buried?clamp(31/Math.hypot(x-elbow,y-lineY),0,.58):0
   const X=x+(elbow-x)*frac,Y=y+(lineY-y)*frac
   leg(elbow,lineY,X,Y)
   if(buried)leg(X,Y,x,y,true)
   g.restore()
   placed.push([n,marker,x,y,color,sel,muted])
 }
 for(const [n,marker,x,y,color,sel,muted] of placed.sort((a,b)=>a[5]-b[5])){
   g.save();g.globalAlpha=muted?.57:1
   const size=sel?(w<500?5.2:7):w<500?3.5:4.6
   marker._x=x;marker._y=y;marker.style.transform='translate('+(x-18)+'px,'+(y-18)+'px)'
   glow(x,y,sel?23:14,color,sel?.65:.24);dot(x,y,size+1.5,'#071018');dot(x,y,size,color)
   if(n.role==='Origin')dot(x,y,size-1.9,'#10151e')
   else dot(x,y,2,'white')
   if(sel){g.strokeStyle=color;g.lineWidth=1;g.beginPath();g.arc(x,y,w<500?9:13,0,Math.PI*2);g.stroke()}
   g.restore()
 }
}
function allowed(){return inView&&!document.hidden&&!ref.open&&(S.spin||(S.playing&&S.visible.size))}
function schedule(){
 if(!allowed()){cancelAnimationFrame(frame);frame=0;prev=0;return}
 if(!frame)frame=requestAnimationFrame(tick)
}
function tick(now){
 frame=0;if(!allowed()){prev=0;return}
 if(!prev)prev=now
 if(S.spin&&anatomy?.ready&&!anatomy.ready()){schedule();return}
 if(now-prev>=1000/(S.spin&&anatomy?.mode==='software'?15:30)-1){
  const dt=Math.min(.16,(now-prev)*.001);prev=now
  if(S.spin)S.yaw+=dt*.29
  if(S.playing)S.time+=dt
  paint(S.spin)
 }
 schedule()
}
document.addEventListener('visibilitychange',schedule)
ref.addEventListener('close',schedule)
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()}).observe(container)
new ResizeObserver(resize).observe(container)
document.fonts.ready.then(update)
resize();update()
// Load each source at most once, and only if its view was requested.
const nativeGL=!!modelCanvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
const getMRI=()=>mriPromise??=readMesh(scene.anatomy).then(parts=>{
 mri=parts
 anatomy?.addMRI?.(parts)
 return parts
})
const getStudio=()=>exteriorPromise??=readExterior(scene.exterior).then(part=>{
 studioTips=surfaceTargets(part,[nodes.pfc.position,...scene.targets.pfc])
 exterior=part
 anatomy?.addExterior?.(part)
 return part
}).catch(()=>null)
let generation=0
async function load(){
 const ticket=++generation
 const status=$('#loader')
 const ready=S.cut?mri:exterior
 if(!ready){status.hidden=false;status.textContent=S.cut?'Loading MRI…':'Loading brain…'}
 try{
   if(!S.cut&&nativeGL)await getStudio()
   if(ticket!==generation)return
   if(S.cut||!exterior)await getMRI()
   if(ticket!==generation)return
   if(!anatomy)anatomy=brain(modelCanvas,mri,exterior)
   activeSource=S.cut?'cutaway':exterior?'studio':'mri'
   container.dataset.surface=activeSource
   container.dataset.renderer=anatomy.mode
   $('#surfaceSource').textContent=S.cut?'MRI · Cutaway':exterior?'BioBank · Surface':'MRI · Surface'
   $('#openingControl').hidden=!S.cut||anatomy.mode!=='webgl'
   status.hidden=true
   update()
 }catch(error){
   if(ticket!==generation)return
   if(S.cut&&exterior){
     S.cut=false;S.structure=null;update();await load()
     $('#surfaceSource').textContent='BioBank · MRI unavailable'
     return
   }
   console.error('Anatomy display failed',error)
   container.dataset.renderer='diagram';status.textContent='Diagram only · Brain surface unavailable';status.hidden=false;status.style.top='4px'
 }
}
modelCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();generation++;anatomy=null;container.dataset.renderer='diagram'})
modelCanvas.addEventListener('webglcontextrestored',load)
load()

// Only verified live experiences receive routes. The three dopamine projections
// are one collection of lessons inside Brain, never separate library entries.
const catalog=[
 {id:'brain',title:'Brain',system:'Nervous system',lesson:'Dopamine pathways',
  description:'Compare three circuits that connect the midbrain to the cortex and striatum.',
  poster:'/studio/anatomy/library-thumbnails/brain-96572f5a7a8043c6.webp',image:'Side view of the brain with a highlighted prefrontal region',
  open:async()=>{
   document.querySelector('#mount').replaceWith(document.querySelector('#brainTemplate').content.cloneNode(true))
   await import('./app.js')
  }},
 {id:'heart',title:'Heart',system:'Cardiovascular system',lesson:'Cardiac conduction',
  description:'Trace one electrical impulse and discover why the upper chambers contract first.',
  poster:'/studio/anatomy/library-thumbnails/internal-heart-cutaway-84f791de84679e9a.webp',image:'Heart cutaway showing the chambers and muscular walls',
  open:async()=>{const {start}=await import('./heart.js');start()}},
 {id:'reflex',title:'Reflex arc',topic:'Withdrawal and reciprocal inhibition'},
 {id:'kidney',title:'Kidney',topic:'Transport along the nephron'},
 {id:'circulation',title:'Circulation',topic:'Pulmonary and systemic loops'},
 {id:'endocrine',title:'Endocrine feedback',topic:'Hormone regulation'}
]
const q=new URL(location.href).searchParams
const id=q.get('experience')||(['compare','layer','view','cut'].some(k=>q.has(k))?'brain':'')
const selected=catalog.find(e=>e.open&&e.id===id)
const sources=document.querySelector('#sources')
const svg=(path)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
document.querySelector('[data-icon=book]').innerHTML=svg('M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6ZM12 6V20')
if(selected){
 if(selected.id==='brain'&&!q.has('experience')){
   const link=new URL(location.href)
   link.searchParams.set('experience','brain')
   history.replaceState(null,'',link)
 }
 document.body.dataset.page=selected.id
 document.title=selected.title+' · '+selected.lesson+' · NaS Dynamics'
 sources.hidden=false
 await selected.open()
}else{
 document.body.dataset.page='library'
 document.querySelector('#home').setAttribute('aria-current','page')
 const main=document.createElement('main')
 main.id='library'
 main.innerHTML=`
  <div class="intro">
    <h1>Explore the body</h1>
    <p>Choose a system and follow its signals in motion.</p>
  </div>
  <section class="experiences" aria-label="Interactive experiences">
  ${catalog.filter(e=>e.open).map(e=>`
   <a href="?experience=${e.id}" class="experience ${e.id}" aria-labelledby="${e.id}-name ${e.id}-lesson">
    <div class="portrait" data-model="${e.id}">
     <img src="${e.poster}" alt="" referrerpolicy="no-referrer">
     <canvas aria-label="${e.image}" role="img"></canvas>
    </div>
    <div class="caption">
     <div class="family">${e.system}</div>
     <h2 id="${e.id}-name">${e.title}</h2>
     <p id="${e.id}-lesson"><strong>${e.lesson}.</strong> ${e.description}</p>
     <span class="action">Explore ${e.title.toLowerCase()}</span>
    </div>
   </a>`).join('')}
  </section>
  <section class="planned" aria-labelledby="planTitle">
   <h2 id="planTitle">Planned experiences</h2>
   <ul>${catalog.filter(e=>!e.open).map(e=>`<li><strong>${e.title}</strong><span>${e.topic}</span></li>`).join('')}</ul>
  </section>`
 document.querySelector('#mount').replaceWith(main)
 // The thumbnails are drawn from the live web models only once, with
 // no permanent animation loop. Keep the official poster if WebGL is absent.
 const cards=[...main.querySelectorAll('[data-model]')]
 async function portrait(card){
  const c=card.querySelector('canvas')
  const gl=c.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!gl)return
  const {width:w,height:h}=card.getBoundingClientRect()
  const dpr=Math.min(devicePixelRatio,1.75)
  if(card.dataset.model==='brain'){
   const [{readExterior,brain},{scene}]=await Promise.all([import('./brain.js'),import('./scene.js')])
   const ext=await readExterior(scene.exterior)
   const renderer=brain(c,null,ext)
   renderer.paint({w,h,dpr,r:Math.min(w*.46,h*.52),cx:w*.50,cy:h*.51,opacity:1,blue:true,orange:false,pink:false,cut:false,opening:.66,yaw:.42,pitch:-.14})
  }else{
   const {heartView}=await import('./heart-model.js')
   const viewer=await heartView(c)
   viewer.draw(w,h,dpr,-.14,.025)
  }
  card.dataset.ready='true'
 }
 await Promise.allSettled(cards.map(portrait))
}

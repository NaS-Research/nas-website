// Exactly one decoder per model. The same player moves to the matching tile
// when the three-copy strip wraps; keyboard and reader links remain untouched.
export function observeHeroVideos(strip, manuallyStopped) {
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const tiles=[...strip.querySelectorAll("[data-motion]")].map(tile=>({
    node:tile, id:tile.dataset.motionId, src:tile.dataset.motion,
    layer:tile.querySelector(".mw-hero-video-layer")
  }));
  const players=new Map(), failed=new Set();
  let visible=false, frame=0;
  function remove(id) {
    const entry=players.get(id);
    if(!entry)return;
    players.delete(id);
    entry.video.pause();
    entry.video.removeAttribute("src");
    entry.video.load();
    entry.video.remove();
  }
  function install(tile) {
    const video=document.createElement("video");
    video.preload="none";
    video.defaultMuted=true;
    video.muted=true;
    video.loop=true;
    video.playsInline=true;
    video.disablePictureInPicture=true;
    video.setAttribute("disableRemotePlayback","");
    video.setAttribute("aria-hidden","true");
    video.setAttribute("tabindex","-1");
    video.addEventListener("playing",()=>{
      if("requestVideoFrameCallback" in video){
        video.requestVideoFrameCallback(()=>{video.dataset.ready=""});
      }else video.dataset.ready="";
    },{once:true});
    video.addEventListener("error",()=>{
      if(players.get(tile.id)?.video!==video)return;
      failed.add(tile.id);
      remove(tile.id); update();
    });
    const entry={video,requested:false};
    players.set(tile.id,entry);
    tile.layer.append(video);
    video.src=tile.src;
    return entry;
  }
  function reconcile() {
    frame=0;
    if(reduced.matches){
      for(const id of players.keys())remove(id);
      return;
    }
    if(!visible||document.hidden||manuallyStopped()) {
      for(const entry of players.values()) {
        entry.requested=false;
        entry.video.pause();
      }
      return;
    }
    const left=strip.scrollLeft,right=left+strip.clientWidth, middle=(left+right)/2;
    const eligible=tiles.flatMap(tile=>{
      if(failed.has(tile.id))return [];
      const x=tile.node.parentElement.offsetLeft+tile.node.offsetLeft, width=tile.node.offsetWidth;
      const exposed=Math.min(right,x+width)-Math.max(left,x);
      if(exposed<width*.18)return [];
      return [{...tile, priority:Math.abs(x+width/2-middle)-(players.has(tile.id)?26:0)}];
    }).sort((a,b)=>a.priority-b.priority);
    const selected=new Map();
    // Keep a true 4K decoder on the leading tile. Playing two neighboring
    // captures while also panning caused visible drops when the peeks switched.
    const cap=1;
    for(const tile of eligible) {
      if(!selected.has(tile.id))selected.set(tile.id,tile);
      if(selected.size>=cap)break;
    }
    for(const id of players.keys())if(!selected.has(id))remove(id);
    for(const [id,tile] of selected) {
      const entry=players.get(id)??install(tile);
      if(entry.video.parentElement!==tile.layer){
        if(tile.layer.moveBefore)tile.layer.moveBefore(entry.video,null);
        else tile.layer.append(entry.video);
        if(entry.video.paused)entry.requested=false;
      }
      if(!entry.requested){
        entry.requested=true;
        // Muted inline playback is allowed in current Safari and Chromium
        // policies. A user preference or codec failure still leaves the poster.
        entry.video.play().catch(()=>{});
      }
    }
  }
  function update(){
    if(!frame)frame=requestAnimationFrame(reconcile);
  }
  function visibility(){
    if(document.hidden||reduced.matches||!visible||manuallyStopped()){
      if(frame)cancelAnimationFrame(frame);
      reconcile();
    }else update();
  }
  const view=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.08;
    visibility();
  },{threshold:[0,.08,.25]});
  view.observe(strip);
  const resize=new ResizeObserver(update);resize.observe(strip);
  strip.addEventListener("scroll",update,{passive:true});
  reduced.addEventListener("change",visibility);
  document.addEventListener("visibilitychange",visibility);
  update();
  return {update,dispose(){
    if(frame)cancelAnimationFrame(frame);
    resize.disconnect();view.disconnect();
    strip.removeEventListener("scroll",update);
    reduced.removeEventListener("change",visibility);
    document.removeEventListener("visibilitychange",visibility);
    for(const id of players.keys())remove(id);
  }};
}

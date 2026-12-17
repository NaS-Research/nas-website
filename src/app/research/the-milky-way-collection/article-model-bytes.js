import {articleModelDelivery} from "./article-delivery";
const base="/research/the-milky-way-collection/model-assets/";
const assets={
 galaxy:["galaxy"],sagittarius:["sagittarius"],
 earth:["earth/globe","earth/clouds","earth/cities"],jupiter:["jupiter"],uranus:["uranus"],
 saturn:["saturn"],charon:["charon"],comet:["comet-nucleus"],
};
export const articleModelAssets=Object.freeze(Object.fromEntries(Object.entries(assets).map(([kind,paths])=>[kind,Object.freeze(paths.map(path=>base+path))])));
const desktopOrder=["galaxy","earth","sagittarius","jupiter","uranus","saturn","charon","comet"];
const constrainedOrder=["galaxy","earth","jupiter","uranus","saturn","comet","sagittarius","charon"];
const plan=desktopOrder.flatMap(kind=>articleModelAssets[kind]);
const known=new Set(plan);
const backgroundLimit=2,totalLimit=3;

export function createArticleModelBytes(){
 const jobs=new Map(), completed=new Set();
 const lifetime=new AbortController();
 let running=0, background=0, started=false, timer=0;

 const prefersLessData=()=>{
  const con=navigator.connection;
  return Boolean(con?.saveData||["slow-2g","2g"].includes(con?.effectiveType)||matchMedia("(prefers-reduced-data: reduce)").matches);
 };
 const finish=(job,error,blob)=>{
  running--;if(!job.foreground)background--;
  if(error){jobs.delete(job.url);job.reject(error);}
  else {completed.add(job.url);job.state="warm";job.resolve(blob);}
  pump();
 };
 function pump(){
  if(lifetime.signal.aborted)return;
  while(running<totalLimit){
   const queue=[...jobs.values()].filter(job=>job.state==="queued");
   // Reserve a third slot for a reader who scrolls/jumps ahead while two
   // background requests are already in flight. Never refetch to promote.
   const lowOk=started&&!document.hidden&&!prefersLessData()&&background<backgroundLimit;
   const job=queue.find(q=>q.foreground)||(lowOk?queue[0]:null);
   if(!job)break;
   job.state="fetching";running++;if(!job.foreground)background++;
   fetch(articleModelDelivery[job.url.slice(base.length)],{signal:lifetime.signal,cache:"force-cache",credentials:"omit",redirect:"error",priority:job.foreground?"high":"low"})
    .then(response=>{
     if(!response.ok)throw Error("Article model resource did not load");
     return response.blob();
    })
    .then(blob=>finish(job,null,blob),error=>finish(job,error));
  }
 }
 function get(url,foreground){
  if(!known.has(url))throw Error("Unknown article model resource");
  let job=jobs.get(url);
  if(!job){
   job={url,foreground,state:"queued"};
   job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject;});
   job.promise.catch(()=>{});
   jobs.set(url,job);
  }else if(foreground&&job.state==="queued")job.foreground=true;
  return job;
 }
 function promote(kind){
  // A cached model/texture is a byte-only Blob until the near-view renderer
  // asks to decode it. Blob promises deduplicate requests and in-flight data.
  for(const url of articleModelAssets[kind]||[])get(url,true);
  pump();
 }
 function visible(){if(document.visibilityState==="visible")pump();}
 return {
  start(){
   if(timer||started)return;
   document.addEventListener("visibilitychange",visible);
   timer=window.setTimeout(()=>{
    timer=0;started=true;
    if(!prefersLessData()){
     const net=navigator.connection;
     const constrained=matchMedia("(max-width: 767px)").matches||net?.effectiveType==="3g"||(net?.downlink>0&&net.downlink<6);
     for(const url of (constrained?constrainedOrder:desktopOrder).flatMap(kind=>articleModelAssets[kind]))
      if(!completed.has(url))get(url,false);
     pump();
    }
   },850); // Give the opening artwork and navigation an unshared head start.
  },
  promote,
  approach(kind){if(!prefersLessData())promote(kind);},
  async read(url,signal){
   if(signal?.aborted||lifetime.signal.aborted)throw new DOMException("Article view closed","AbortError");
   const job=get(url,true);
   pump();
   let abort;
   try{
    const cancellation=signal?new Promise((_,reject)=>{
     abort=()=>reject(new DOMException("Article view closed","AbortError"));
     signal.addEventListener("abort",abort,{once:true});
    }):null;
    const blob=await (cancellation?Promise.race([job.promise,cancellation]):job.promise);
    if(signal?.aborted)throw new DOMException("Article view closed","AbortError");
    const bytes=await blob.arrayBuffer();
    // The provider shares the parsed scene for each model. After first
    // consumption, release the warmed Blob; HTTP cache is a secondary backstop.
    if(jobs.get(url)===job)jobs.delete(url);
    return bytes;
   }finally{if(abort)signal.removeEventListener("abort",abort)}
  },
  dispose(){
   window.clearTimeout(timer);
   document.removeEventListener("visibilitychange",visible);
   lifetime.abort();
   for(const job of jobs.values())if(job.state==="queued")job.reject(new DOMException("Article view closed","AbortError"));
   jobs.clear();completed.clear();
  }
 };
}

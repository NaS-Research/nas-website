const assert=require('node:assert/strict');
const fs=require('node:fs');
const Module=require('node:module');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=process.cwd(),req=Module.createRequire(path.join(root,'package.json'));

(async()=>{
 const swc=req('next/dist/build/swc');await swc.loadBindings();
 const file=path.join(root,'src/components/admin/ActivityConsole.jsx');
 const {code}=await swc.transform(fs.readFileSync(file,'utf8'),{filename:file,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
 const React=req('react'),{renderToStaticMarkup}=req('react-dom/server');
 const imports={
  '@/lib/admin/agent-tree.mjs':await import(pathToFileURL(path.join(root,'src/lib/admin/agent-tree.mjs'))),
  '@/lib/admin/daily-work.mjs':await import(pathToFileURL(path.join(root,'src/lib/admin/daily-work.mjs'))),
  '@/lib/admin/activity-poller.mjs':{startActivityPolling(){throw Error('No poll from server renders');}},
  '@/app/account/admin/clinical-entries/Queue':()=>React.createElement('section',null,'Library work'),
  '@/app/account/admin/clinical-entries/queue.module.css':{},
 };
 let snapshot,connection;
 const m=new Module(file+'.states.cjs');
 // Seed the real component at the poll boundary. No route or session bypass.
 m.require=id=>id==='react'?{...React,useState(value){
   const [state,update]=React.useState(value);
   if(value===null)return [nulls++===0?snapshot:now,update];
   if(value?.state==='connecting')return [{state:connection},update];
   return [state,update];
 }}:imports[id]??req(id);
 m._compile(code,file+'.states.cjs');
 const now=Date.parse('2026-12-21T16:00:00Z'),at=ms=>new Date(now-ms).toISOString();
 let nulls;
 function render(jobs=[],age=0,state='connected'){
   nulls=0;connection=state;
   snapshot={sources:[{source:'website',device:'qa',received_at:at(age),payload:{jobs}}]};
   const body=renderToStaticMarkup(React.createElement(m.exports.default));
   assert.doesNotMatch(body,/coverage|activity report|producer session|backend|no matching work|check status|Website|research|video|historical/i);
   return body;
 }
 const work={id:1,status:'running',name:'Review draft',observedAt:at(5000),stateChangedAt:at(30000)};
 for(const empty of [render(),render([work],92000),render([work],0,'offline'),render([work],0,'interrupted'),
   ...[{status:'done'},{status:'cancelled'},{status:'unknown'},{stateChangedAt:at(259200000)},
   {stateChangedAt:null},{observedAt:at(94000)},{observedAt:undefined}].map(change=>render([{...work,...change}]))]){
   assert.match(empty,/Library work/);assert.doesNotMatch(empty,/Recent work|Review draft/);
 }
 const current=render([work]);
 assert.match(current,/Review draft/);assert.match(current,/Active/);
 const mixed=render([work,{...work,id:2,status:'blocked',name:'Unblock draft',blocker:{taskId:'real-id',provenance:'QA',nextAction:'Review source'}}]);
 assert.match(mixed,/Needs attention/);assert.match(mixed,/Review source/);assert.match(mixed,/real-id/);
 assert.doesNotMatch(mixed,/Waiting/);
 assert.doesNotMatch(render([work],0,'unauthorized'),/Library work|Review draft/);
 console.log('PASS admin display with current, historical, expired, missing, mixed and unauthorized snapshots');
})().catch(e=>{console.error(e);process.exitCode=1;});

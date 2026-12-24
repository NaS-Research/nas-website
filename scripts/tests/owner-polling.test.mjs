import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {transformSync} from 'next/dist/build/swc/index.js';
import * as featured from '../../src/lib/featured-terminology.mjs';
import * as priorities from '../../src/lib/admin/priority-backlog.mjs';
import * as checklist from '../../src/lib/admin/work-checklist.mjs';

const require=createRequire(import.meta.url);
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const day=86400000;
function mount(file, extra='') {
  const calls=[], timers=new Set(), states=[], effects=[], exports={};
  const document={hidden:false};
  let now=Date.parse('2026-12-24T17:00:00Z'),index=0, denied=false;
  const start=now;
  const schedule=(fn,ms,repeat=false)=>{
    const t={fn,ms,due:now+ms,repeat};
    timers.add(t);
    return t;
  };
  const cancel=t=>timers.delete(t);
  const window={setTimeout:schedule,clearTimeout:cancel};
  const item={id:'example',day:'2026-12-24',title:'Example',status:'working',priority:1};
  async function fetch(url,options){
    calls.push(options.method||'GET');
    return {ok:!denied,status:denied?403:200,json:async()=>{
      assert.notEqual(options.method,'HEAD');
      return {items:[item],slots:[],item:{...item,completed_at:new Date(now).toISOString()},
        terms:[{id:'sample',title:'Sample',roots:[],definition:'Fixture'}]};
    }};
  }
  const hooks={
    useState(initial){
      const i=index++;
      if(!(i in states)) states[i]=initial;
      return [states[i],v=>{states[i]=typeof v==='function'?v(states[i]):v;}];
    },
    useRef(initial){const i=index++;return states[i]??={current:initial};},
    useEffect(run,deps){
      const i=index++,prev=effects[i];
      if(prev && deps.every((v,n)=>v===prev.deps[n]))return;
      prev?.clean?.();
      effects[i]={deps,clean:run()};
    }
  };
  const imports={'react':hooks,'next/link':'a','@/lib/featured-terminology.mjs':featured,
    '@/lib/admin/work-checklist.mjs':checklist,'@/lib/admin/priority-backlog.mjs':priorities,
    './work-checklist.module.css':{}};
  const source=readFileSync(new URL('../../src/components/'+file+'.jsx',import.meta.url),'utf8');
  const code=transformSync(source+extra,{jsc:{parser:{syntax:'ecmascript',jsx:true},
    transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}}).code;
  vm.runInNewContext(code,{exports,require:key=>imports[key]??require(key),document,window,fetch,
    AbortController,Date:class extends Date{static now(){return now;}},
    setInterval:(fn,ms)=>schedule(fn,ms,true),clearInterval:cancel});
  return {calls,timers,document,deny(){denied=true;},
    render(...args){index=0;return (exports.inspect??exports.default)(...args);},
    stop(){for(const effect of effects)effect?.clean?.();},
    async advance(ms){
      const target=now+ms;
      for(;;){
        const next=[...timers].sort((a,b)=>a.due-b.due)[0];
        if(!next||next.due>target)break;
        now=next.due;
        if(next.repeat)next.due+=next.ms;else timers.delete(next);
        next.fn();await settle();
      }
      now=target;
    },props:{initialNow:start}};
}
function find(node,match) {
  if(Array.isArray(node))return node.map(x=>find(x,match)).find(Boolean);
  if(!node?.props)return;
  return match(node)?node:find(node.props.children,match);
}
test('Daily Progress starts immediately, polls once per 180 s, refreshes after sync and save, stops hidden',async()=>{
  const h=mount('admin/WorkChecklist');
  const render=()=>h.render(h.props);
  render();await settle();render();
  assert.deepEqual(h.calls,['POST','GET']);
  await h.advance(179999);assert.equal(h.calls.length,2);
  await h.advance(1);assert.deepEqual(h.calls,['POST','GET','GET']);
  find(render(),n=>n.props.children==='Refresh').props.onClick();
  render();await settle();assert.deepEqual(h.calls.slice(3),['POST','GET']);
  const entry=find(render(),n=>n.props.item?.id==='example');
  await entry.props.onComplete(entry.props.item);
  render();await settle();assert.deepEqual(h.calls.slice(5),['PATCH','POST','GET']);
  assert.equal(h.timers.size,1);
  h.document.hidden=true;
  await h.advance(180000);assert.equal(h.calls.length,8);
  h.stop();assert.equal(h.timers.size,0);
  const resumed=mount('admin/WorkChecklist');resumed.deny();resumed.render(resumed.props);await settle();
  assert.equal(find(resumed.render(resumed.props),n=>n.props.item),undefined);
  resumed.stop();
});
const dictionary=()=>mount('member/WorkspaceMedicalTerminology','\nexport {useFeaturedDictionary as inspect};');
test('featured catalog uses a full day, keeps expiry on authorized resume, and fetches on stale return or a new visit',async()=>{
  assert.equal(featured.FEATURED_TERM_RECHECK,day);
  const h=dictionary();
  h.render(true,true);await settle();await h.advance(60000);
  assert.deepEqual(h.calls,['GET']);
  h.render(true,false);assert.equal(h.timers.size,0);
  h.render(true,true);await settle();
  assert.deepEqual(h.calls,['GET','HEAD']);
  await h.advance(day-60001);assert.equal(h.calls.length,2);
  await h.advance(1);assert.equal(h.calls.at(-1),'GET');assert.equal(h.timers.size,1);
  h.render(true,false);await h.advance(day+1);assert.equal(h.calls.length,3);
  h.render(true,true);await settle();assert.deepEqual(h.calls,['GET','HEAD','GET','GET']);
  h.stop();assert.equal(h.timers.size,0);
  const visit=dictionary();visit.render(true,true);await settle();
  assert.deepEqual(visit.calls,['GET']);visit.stop();
});
test('no featured catalog for guests, and authorization loss clears data on return',async()=>{
  const h=dictionary();h.render(false,true);await settle();assert.equal(h.calls.length,0);
  h.render(true,true);await settle();h.render(true,false);h.deny();h.render(true,true);await settle();
  const [snapshot]=h.render(true,true);
  assert.equal(snapshot.status,'denied');assert.equal(snapshot.terms.length,0);
  h.stop();assert.equal(h.timers.size,0);
});

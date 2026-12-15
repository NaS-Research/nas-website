import test from 'node:test';
import assert from 'node:assert/strict';
import {createOrganLoader} from '../src/lib/anatomy-studio/loader.mjs';
import {initialSelection,reduceSelection,searchStructures,indexScene} from '../src/lib/anatomy-studio/selection.mjs';
import {PUBLIC_STUDIO_MODELS} from '../src/lib/anatomy-studio/public-registry.mjs';
import {frontOrbitWindow,clampFrontOrbit} from '../src/lib/anatomy-release-preview/orbit-window.mjs';
const FIXTURE=Object.freeze({id:'synthetic-organ',label:'Synthetic organ',rights:{adaptationPermitted:true},structures:Array.from({length:14},(_,i)=>({id:`fixture-${i}`,label:`Synthetic part ${i}`,ontologyId:`TEST:${i}`}))});
globalThis.window={location:{origin:'http://127.0.0.1:4388'}};
const asset={...FIXTURE,deliveryURL:'/heart.glb',deliveryApproved:true,byteBudget:10,sourceSHA256:'good'};
function response(bytes){return {ok:true,body:new ReadableStream({start(controller){controller.enqueue(new Uint8Array(bytes));controller.close();}})};}
function harness(options={}){const events=[],disposed=[];return {events,disposed,loader:createOrganLoader({fetcher:async()=>response([1,2,3]),parse:async()=>({id:'parsed'}),dispose:root=>disposed.push(root),notify:event=>events.push(event),digest:async()=> 'good',...options})};}
test('disabled delivery does not fetch or claim loading',async()=>{let calls=0;const h=harness({fetcher:async()=>{calls++;}});await h.loader.load({...asset,deliveryApproved:false});assert.equal(calls,0);assert.deepEqual(h.events.map(x=>x.status),['blocked']);});
test('network errors retain retryable error rather than ready',async()=>{const h=harness({fetcher:async()=>{throw Error('offline');}});await h.loader.load(asset);assert.equal(h.events.at(-1).status,'error');assert.equal(h.events.at(-1).message,'offline');});
test('wrong source bytes never reach GLTF parser',async()=>{let parsed=0;const h=harness({digest:async()=> 'wrong',parse:async()=>{parsed++;}});await h.loader.load(asset);assert.equal(parsed,0);assert.equal(h.events.at(-1).status,'error');});
test('stream budget is enforced before parse',async()=>{let parsed=0;const h=harness({fetcher:async()=>response(new Array(11).fill(0)),parse:async()=>{parsed++;}});await h.loader.load(asset);assert.equal(parsed,0);assert.match(h.events.at(-1).message,/budget/);});
test('successful verified parse reports ready, context loss releases it',async()=>{const h=harness();await h.loader.load(asset);assert.equal(h.events.at(-1).status,'ready');h.loader.contextLost();assert.equal(h.disposed.length,1);assert.equal(h.events.at(-1).status,'context-lost');});
test('late parse after cancellation is disposed, never promoted',async()=>{let resolve;const h=harness({parse:()=>new Promise(done=>{resolve=done;})});const load=h.loader.load(asset);while(!resolve)await new Promise(done=>setTimeout(done,0));h.loader.reset();resolve({id:'late'});await load;assert.equal(h.disposed.length,1);assert(!h.events.some(event=>event.status==='ready'));});
test('retry recovers after a failed fetch',async()=>{let n=0;const h=harness({fetcher:async()=>{if(!n++)throw Error('offline');return response([1]);}});await h.loader.load(asset);await h.loader.load(asset);assert.equal(h.events.at(-1).status,'ready');h.loader.dispose();assert.equal(h.disposed.length,1);});
test('cross-origin source is rejected before fetch',async()=>{let n=0;const h=harness({fetcher:async()=>{n++;}});await h.loader.load({...asset,deliveryURL:'https://elsewhere.invalid/heart'});assert.equal(n,0);assert.equal(h.events.at(-1).status,'error');});
test('hidden selection cannot be restored without reset and isolate does not mutate registry',()=>{const ids=new Set(FIXTURE.structures.map(x=>x.id)),id=FIXTURE.structures[0].id;let state=reduceSelection(initialSelection(),{type:'select',id},ids);state=reduceSelection(state,{type:'hide'},ids);assert.equal(state.selected,null);assert.equal(reduceSelection(state,{type:'select',id},ids),state);assert.deepEqual(reduceSelection(state,{type:'reset'},ids),initialSelection());assert.equal(FIXTURE.structures.length,14);});
test('unknown or missing mesh identities fail closed',()=>{assert.throws(()=>indexScene({traverse:f=>f({isMesh:true,name:'unknown',uuid:'1'})},FIXTURE.structures),/Unmapped/);assert.throws(()=>indexScene({traverse:()=>{}},FIXTURE.structures),/Missing/);});
test('search finds mapped ontology IDs without invented structures',()=>{const part=FIXTURE.structures[0];assert(searchStructures(FIXTURE.structures,part.ontologyId).some(x=>x.id===part.id));assert.equal(searchStructures(FIXTURE.structures,'does-not-exist').length,0);});

test('organ replacement publishes only the new asset identity while disposing late previous geometry',async()=>{let finishOld;const h=harness({parse:async(bytes,source)=>source.id==='old-organ'?new Promise(done=>{finishOld=done;}):({id:source.id})});const old=h.loader.load({...asset,id:'old-organ'});while(!finishOld)await new Promise(done=>setTimeout(done,0));await h.loader.load({...asset,id:'new-organ'});finishOld({id:'old-organ'});await old;const ready=h.events.filter(event=>event.status==='ready');assert.deepEqual(ready.map(event=>event.assetId),['new-organ']);assert.equal(ready[0].model.id,'new-organ');assert(h.disposed.some(model=>model.id==='old-organ'));h.loader.dispose();});


test('the wrist can orbit through the back with bounded tilt and can pan and zoom', () => {
 const wrist = PUBLIC_STUDIO_MODELS.find(model => model.id === 'human-wrist-cutaway');
 assert.notEqual(wrist.viewProfile.enableZoom, false);
 assert.notEqual(wrist.viewProfile.enablePan, false);
 const window = frontOrbitWindow(wrist.viewProfile);
 for (const theta of [-Math.PI, 0, Math.PI, 2 * Math.PI]) {
  assert.deepEqual(clampFrontOrbit({theta, phi: .2, radius: 2}, window), {theta, phi: window.minPhi, radius: 2});
  assert.equal(clampFrontOrbit({theta, phi: Math.PI}, window).phi, window.maxPhi);
  assert.equal(clampFrontOrbit({theta, phi: Math.PI / 2 + .2}, window).phi, Math.PI / 2 + .2);
 }
});

test('article cutaways retain their narrow front orbit', () => {
 const profile = {kind: 'front-cutaway-orbit', frontDirection: [0, 0, 1], horizontalHalfAngle: Math.PI / 6, verticalHalfAngle: 0};
 assert.equal(clampFrontOrbit({theta: Math.PI, phi: .2}, frontOrbitWindow(profile)).theta, Math.PI / 6);
 assert.throws(() => frontOrbitWindow({...profile, horizontalHalfAngle: Math.PI}));
});

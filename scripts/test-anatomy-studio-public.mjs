import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {ATELIER_ORGANS,deliveryBlock} from '../src/lib/anatomy-studio/registry.mjs';import {filterStudioModels,studioModelTaxonomy} from '../src/lib/anatomy-studio/library-taxonomy.mjs';
import {PUBLIC_STUDIO_ORGANS,PUBLIC_STUDIO_MODELS} from '../src/lib/anatomy-studio/public-registry.mjs';import {createOrganLoader} from '../src/lib/anatomy-studio/loader.mjs';
const origin='https://nasresearch.bio';function h(asset,hostname='nasresearch.bio'){globalThis.window={location:{origin,hostname}};const events=[];let fetches=0,parsed=0;const loader=createOrganLoader({notify:e=>events.push(e),dispose:()=>{},digest:async()=>asset.sourceSHA256,parse:async()=>{parsed++;return {};},fetcher:async()=>{fetches++;return {ok:true,body:new ReadableStream({start(c){c.enqueue(new Uint8Array([1,2,3]));c.close();}})};}});return {loader,events,counts:()=>({fetches,parsed})};}
test('Exactly seventeen explicit identities are released with verified payload hashes',()=>{assert.equal(PUBLIC_STUDIO_ORGANS.length,17);for(const a of PUBLIC_STUDIO_ORGANS){const bytes=readFileSync(new URL('../public'+a.deliveryURL,import.meta.url));assert.ok(bytes.length<10_000_000 && bytes.length<=a.byteBudget && a.byteBudget-bytes.length<=1024);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sourceSHA256);assert.equal(a.publicationApproved,true);assert.equal(a.deliveryScope,'nas-public-website');if(ATELIER_ORGANS.some(o=>o.id===a.id)){assert.equal(a.rights.licenseVerified,false);assert.equal(a.rights.userProvidedLicense,'MIT');}}});
test('Private registry permissions are preserved',()=>{for(const a of ATELIER_ORGANS){assert.equal(a.deliveryScope,'loopback-admin-only');assert.equal(a.publicationApproved,false);assert.equal(a.rights.publicWebsiteUseAuthorized,undefined);}});
test('Public production origin reaches verified loader ready state',async()=>{const a=PUBLIC_STUDIO_ORGANS[0],x=h(a);await x.loader.load(a);assert.deepEqual(x.counts(),{fetches:1,parsed:1});assert.equal(x.events.at(-1).status,'ready');x.loader.dispose();});
test('Private assets still reject production origin before fetching',async()=>{const a=ATELIER_ORGANS[0],x=h(a);await x.loader.load(a);assert.equal(x.counts().fetches,0);assert.equal(x.events.at(-1).status,'error');});
test('Public release rejects unconfigured origins before fetching',async()=>{const a=PUBLIC_STUDIO_ORGANS[0],x=h(a,'elsewhere.invalid');await x.loader.load(a);assert.equal(x.counts().fetches,0);assert.equal(x.events.at(-1).status,'error');});
test('Publication and website-use approval are both required',()=>{const a=PUBLIC_STUDIO_ORGANS[0];assert.ok(deliveryBlock({...a,publicationApproved:false}));assert.ok(deliveryBlock({...a,rights:{...a.rights,publicWebsiteUseAuthorized:false}}));});
test('Both approved platelet states are listed in study order with original materials',()=>{
 const states=PUBLIC_STUDIO_ORGANS.filter(model=>model.id.startsWith('platelet-'));
 assert.deepEqual(states.map(({id})=>id),['platelet-resting','platelet-activated']);
 for(const model of states){
  assert.equal(model.preserveMaterials,true);
  assert.equal(model.rights.publicWebsiteUseAuthorized,true);
 }
});

test('Approved bronchial tree has a whole-tree selection and exact optimized identity',()=>{const a=PUBLIC_STUDIO_ORGANS.find(x=>x.id==='bronchial-tree');assert.ok(a);assert.equal(a.sourceSHA256,'ea8e291853e19336fd9499182c3791cd30afc8551a9bf4ee9fb40280b8898245');assert.equal(a.byteBudget,5204908);assert.equal(a.preserveMaterials,true);assert.deepEqual(a.structures,[{id:'bronchial-tree',label:'Bronchial tree'}]);const bytes=readFileSync(new URL('../public'+a.deliveryURL,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sourceSHA256);});

test('Alveoli use the exact efficient BioBank identity and one whole-model selection',()=>{
 const a=PUBLIC_STUDIO_ORGANS.find(x=>x.id==='alveolar-acinus');
 assert.equal(a.label,'Alveoli');
 assert.equal(a.deliveryURL,'/studio/anatomy/nas/alveolar-acinus-2818916c7903939b.glb');
 assert.equal(a.sourceSHA256,'2818916c7903939b1217e7e367f2587040b0e78d1cb6e3dd4d3024f20fa02af7');
 assert.equal(a.byteBudget,5495644);
 assert.deepEqual(a.structures,[{id:'alveolar-acinus',label:'Alveoli'}]);
 assert.equal(a.preserveMaterials,true);
 const bytes=readFileSync(new URL('../public'+a.deliveryURL,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sourceSHA256);
});

test('Respiratory spans human anatomy, tissue, and both approved medication models',()=>{
 const respiratory=filterStudioModels(PUBLIC_STUDIO_MODELS,{biologicalGroup:'human',system:'Respiratory'});
 assert.deepEqual(respiratory.map(model=>model.id).sort(),[
  'alveolar-acinus','bronchial-tree','generic-capped-inhaler','lungs','perrigo-8-5-g-carton',
 ]);
 assert.deepEqual(filterStudioModels(respiratory,{scale:'microscopic'}).map(model=>model.id),['alveolar-acinus']);
 const devices=filterStudioModels(respiratory,{collection:'medications',scale:'macroscopic',query:'albuterol'});
 assert.deepEqual(devices.map(model=>studioModelTaxonomy(model).subcollection),['Inhalers','Packaging']);
 for(const model of devices){
  const bytes=readFileSync(new URL('../public'+model.deliveryURL,import.meta.url));
  assert.equal(deliveryBlock(model),null);
  assert.equal(bytes.length,model.byteBudget);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),model.sourceSHA256);
 }
});

test('Biological group, scale, and collection remain independent',()=>{
 const example={label:'Example enzyme',taxonomy:{collection:'molecules',biologicalGroups:['bacterium'],
  systems:[],scale:'molecular',subcollection:'Enzymes'}};
 const models=[...PUBLIC_STUDIO_MODELS,example];
 assert.deepEqual(filterStudioModels(models,{biologicalGroup:'bacterium',collection:'molecules',scale:'molecular',query:'enzyme'}),[example]);
 assert.deepEqual(filterStudioModels(models,{biologicalGroup:'human',collection:'molecules'}),[]);
});

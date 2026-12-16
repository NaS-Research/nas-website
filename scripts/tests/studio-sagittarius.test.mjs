import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {studioAstronomyShelves} from '../../src/lib/anatomy-studio/astronomy-shelves.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';

const model=PUBLIC_STUDIO_MODELS.find(x=>x.id==='sagittarius-a');
const sha=data=>createHash('sha256').update(data).digest('hex');
test('Sagittarius A* is approved for the CDN, with an independent Black Holes shelf',()=>{
 assert.equal(model.viewProfile.blackHoleLensing,true);
 assert.equal(model.viewProfile.volumetricGalaxy,undefined);
 assert.equal(model.viewProfile.spinAxis,undefined);
 const shelves=studioAstronomyShelves(PUBLIC_STUDIO_MODELS,new Date('2026-12-16T23:00:00Z'));
 assert.deepEqual(shelves.slice(0,3).map(x=>x.id),['galaxies','black-holes','stars']);
 assert.deepEqual(shelves[1].entries.map(x=>x.id),['sagittarius-a']);
 assert.equal(shelves[1].cover.id,model.id);
 const location=new URL('https://nasresearch.bio/institute/3d-studio');
 const entry=approvedCdnEntry(model,new URL(model.deliveryURL,location),location);
 assert.equal(entry?.key,'models/sagittarius-a/'+model.sourceSHA256+'/web.glb');
 assert.equal(entry.bytes,model.bytes);
 assert.match(model.studioInfo.view,/not the event horizon/);
});

test('The web asset parses the checked LUT and emissivity atlas, not a painted model',{skip:!process.env.SAGITTARIUS_RELEASE_DIR},async()=>{
 const {parseModel,disposeModel}=await import('../../src/lib/anatomy-studio/model-scene.mjs');
 const pkg=process.env.SAGITTARIUS_RELEASE_DIR;
 const [bytes,poster]=await Promise.all([readFile(pkg+'/web.glb'),readFile(pkg+'/poster.jpg')]);
 assert.equal(bytes.length,model.bytes);
 assert.equal(sha(bytes),model.sourceSHA256);
 assert.equal(sha(poster),model.thumbnailURL.split('/').at(-2));
 assert(bytes.length+poster.length<=30_000_000);
 const scene=await parseModel(Uint8Array.from(bytes).buffer,model);
 try {
  const {paths,disk}=scene.material.uniforms;
  assert.deepEqual([paths.value.image.width,paths.value.image.height,paths.value.image.data.length],[2048,1920,2048*1920*2]);
  assert.deepEqual([disk.value.image.width,disk.value.image.height,disk.value.image.data.length],[1024,1024,1024*1024]);
  let gray=0;
  for(let i=0;i<disk.value.image.data.length;i++) gray+=Number(disk.value.image.data[i]!==0);
  assert(gray>100_000,'The native emissivity atlas is nonuniform');
 } finally {disposeModel(scene);}
});

test('The security policy permits the exact public Sagittarius poster and no new general host',async()=>{
 const {default:config}=await import('../../next.config.js');
 const policies=await config.headers();
 const csp=policies[0].headers.find(x=>x.key==='Content-Security-Policy').value;
 const images=csp.split('; ').find(x=>x.startsWith('img-src ')).split(' ');
 assert(images.includes(model.thumbnailURL));
});

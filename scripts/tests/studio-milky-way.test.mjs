import assert from 'node:assert/strict';
import test from 'node:test';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {readFile} from 'node:fs/promises';

const model=PUBLIC_STUDIO_MODELS.find(x=>x.id==='milky-way');
test('Milky Way uses the verified galaxy payload and has no planet controls',()=>{
 assert.equal(model.taxonomy.subcollection,'Galaxy');
 assert.equal(model.taxonomy.scale,'galactic');
 assert.equal(model.viewProfile.volumetricGalaxy,true);
 assert.equal(model.viewProfile.spinAxis,undefined);
 assert(model.bytes+224_873<=50_000_000);
 const at=new URL('http://127.0.0.1/?assetDelivery=cdn-rollout');
 const entry=approvedCdnEntry(model,new URL(model.deliveryURL,at),at);
 assert.equal(entry.key,'models/milky-way/'+model.sourceSHA256+'/web.glb');
});
test('Local release payload validates and loads the embedded volume',{skip:!process.env.MILKY_WAY_GLTF_PATH},async()=>{
 const {parseModel,disposeModel}=await import('../../src/lib/anatomy-studio/model-scene.mjs');
 const {createHash}=await import('node:crypto');
 const bin=await readFile(process.env.MILKY_WAY_GLTF_PATH);
 assert.equal(bin.length,model.bytes);assert.equal(createHash('sha256').update(bin).digest('hex'),model.sourceSHA256);
 const bytes=bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength);
 const scene=await parseModel(bytes,model);
 const points=scene.children.filter(x=>x.isPoints);
 assert(points.reduce((n,x)=>n+x.geometry.getAttribute('position').count,0)>=65000);
 const tex=points[0].material.uniforms.densityMap.value;
 assert.deepEqual([tex.image.width,tex.image.height,tex.image.depth],[320,108,320]);
 assert.equal(tex.image.data.length,320*108*320*4);
 disposeModel(scene);
});

test('Milky Way volume composites its emission over the shared starfield',async()=>{
 const {Group}=await import('three');
 const {buildMilkyWay}=await import('../../src/lib/anatomy-studio/milky-way-volume.mjs');
 const volume={dim:[1,1,1],bufferView:0,lower:[-1,-1,-1],upper:[1,1,1],decode:[1,1,1,1]};
 const scene=await buildMilkyWay({scene:new Group(),parser:{
  json:{extras:{milkyWayVolume:volume}},
  getDependency:async()=>new ArrayBuffer(4),
 }});
 const [box]=scene.children;
 try {
  assert.equal(box.material.transparent,true);
  assert.equal(box.material.premultipliedAlpha,true);
  assert.equal(box.material.depthWrite,false);
  assert.match(box.material.fragmentShader,/color=vec4\(pow\(light,vec3\(1\.\/2\.2\)\),1\.-remaining\)/);
 } finally {
  box.material.uniforms.densityMap.value.dispose();
  box.material.dispose();
  box.geometry.dispose();
 }
});

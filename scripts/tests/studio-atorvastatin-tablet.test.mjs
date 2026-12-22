import test from 'node:test';
import assert from 'node:assert/strict';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {publicStudioMetadata,publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {STUDIO_MODEL_INFORMATION} from '../../src/lib/anatomy-studio/model-information.mjs';

test('Atorvastatin public entry uses only the reviewed generic 10 mg tablet and the unchanged Institute cover',()=>{
 const entry=PUBLIC_STUDIO_MODELS.find(({id})=>id==='atorvastatin-tablet');
 assert.equal(entry.sourceSHA256,'e81314d9c248cd83f0e6b5b1a6254c6a81879cdaa5d2b2d305c85125e04f3436');
 assert.equal(entry.bytes,5222140);
 assert.equal(entry.taxonomy.collection,'medications');
 assert.equal(entry.studioInfo.subtitle,'Generic 10 mg shown');
 assert.equal(entry.studioInfo.href,'/institute/drug-library/atorvastatin');
 assert.equal(entry.thumbnailURL,'/learn/atorvastatin-10mg-85337cd334e92b99.jpg');
 assert.match(entry.studioInfo.source.href,/f15094eb-3161-441e-b8ea-c33db2af6b50/);
 assert.match(STUDIO_MODEL_INFORMATION[entry.id].illustrated,/not branded Lipitor or a pill identification tool/);
 const loc=new URL('https://nasresearch.bio/institute/3d-studio?model=atorvastatin-tablet');
 assert.equal(approvedCdnEntry(entry,new URL(entry.deliveryURL,loc),loc).key,`models/atorvastatin-tablet/${entry.sourceSHA256}/web.glb`);
 assert(publicStudioSearchRecords.some(record=>record.href===loc.pathname+loc.search));
 const meta=publicStudioMetadata(entry.id);
 assert.match(meta.title,/Atorvastatin 10 mg/);
 assert(meta.openGraph.images.some(image=>String(image.url).endsWith(entry.thumbnailURL)));
});

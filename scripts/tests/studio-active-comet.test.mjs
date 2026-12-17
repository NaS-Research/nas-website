import assert from 'node:assert/strict';
import test from 'node:test';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {ACTIVE_COMET_NUCLEUS,ACTIVE_COMET_VOLUME,ACTIVE_COMET_POSTER,ACTIVE_COMET_MODEL_PATH} from '../../src/lib/anatomy-studio/active-comet-delivery.mjs';
test('Active Comet ships exactly the distinct approved nucleus, real RGB volume, and poster under the public model scope',()=>{
 const record=PUBLIC_STUDIO_MODELS.find(({id})=>id==='active-comet');
 assert.equal(record.label,'Active Comet');
 assert.equal(record.taxonomy.subcollection,'Comet');
 assert.equal(record.sourceSHA256,ACTIVE_COMET_NUCLEUS.sha);
 assert.equal(record.thumbnailURL,ACTIVE_COMET_POSTER.url);
 assert.equal(record.viewProfile.activeComet,true);
 assert.match(record.studioInfo.view,/not Tempel 1 or any measured nucleus/);
 const loc=new URL('https://nasresearch.bio/institute/3d-studio?model=active-comet');
 assert.equal(approvedCdnEntry(record,new URL(ACTIVE_COMET_MODEL_PATH,loc),loc).key,ACTIVE_COMET_NUCLEUS.key);
 assert.equal(ACTIVE_COMET_VOLUME.bytes,240*128*96*3);
 assert.equal(ACTIVE_COMET_VOLUME.type,'application/octet-stream');
 assert.equal(ACTIVE_COMET_NUCLEUS.bytes+ACTIVE_COMET_VOLUME.bytes+ACTIVE_COMET_POSTER.bytes,11800689);
 for(const asset of [ACTIVE_COMET_NUCLEUS,ACTIVE_COMET_VOLUME,ACTIVE_COMET_POSTER]) {
  assert.match(asset.sha,/^[0-9a-f]{64}$/);
  assert(asset.key.startsWith(`models/active-comet/${asset.sha}/`));
 }
});

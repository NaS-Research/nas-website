
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {studioModelTaxonomy,studioOrganModelRows} from '../../src/lib/anatomy-studio/library-taxonomy.mjs';
import notes from '../../src/lib/anatomy-studio/model-information-records.mjs';
const h='d5b14c7c6de77d60f98d95fe175d504e2c133e4ee5ab75486db07ae0f9651492';
const thumb='https://d2jscton1nmbq9.cloudfront.net/models/hand-and-forearm/fd97dc925fa47e0f6d14a61f17970e0dbdfde2f214dd2d2077d777f4015afe6e/poster.jpg';
const site=new URL('https://nasresearch.bio/institute/3d-studio?model=hand-and-forearm');
test('v08r3 exact bounded GLB and exact approved poster; no old-only path',()=>{
 const m=PUBLIC_STUDIO_MODELS.find(v=>v.id==='hand-and-forearm');
 assert.equal(m.sourceSHA256,h);assert.equal(m.bytes,18213016);assert.equal(m.thumbnailURL,thumb);
 const url=new URL(m.deliveryURL,site);const entry=approvedCdnEntry(m,url,site);
 assert.equal(entry.key,'models/hand-and-forearm/'+h+'/web.glb');
 assert.equal(approvedCdnEntry({...m,sourceSHA256:'e60ec149f7f5c888ec98dc29c47ef757d676280505204528cfb0bb500de34d43'},url,site),null);
 const conf=readFileSync(new URL('../../next.config.js',import.meta.url),'utf8');
 assert.equal(conf.split(thumb).length,2);
 assert(!conf.includes('https://d2jscton1nmbq9.cloudfront.net/models/hand-and-forearm/ '));
});
test('separate neutral human model, preserves current wrist cutaway and scientific sources',()=>{
 const m=PUBLIC_STUDIO_MODELS.find(v=>v.id==='hand-and-forearm'),w=PUBLIC_STUDIO_MODELS.find(v=>v.id==='human-wrist-cutaway');
 assert.equal(studioModelTaxonomy(m).taxon,'Homo sapiens');
 const groups=studioOrganModelRows([m,w]);
 assert.equal(groups.length,2);assert(groups.some(a=>a.label==='Hand and Forearm'));assert(groups.some(a=>a.label==='Wrist'));
 assert.equal(m.viewProfile.stillFallback,true);
 const n=notes.find(([id])=>id===m.id)[1];
 assert.match(n.watchFor,/little-finger side/);assert.match(n.illustrated,/not a clinical scan/);
 assert(n.sources.some(e=>e.href==='https://pubmed.ncbi.nlm.nih.gov/30017416/'));
});

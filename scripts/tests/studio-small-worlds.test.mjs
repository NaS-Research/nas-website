import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Vector3} from 'three';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '../../src/lib/anatomy-studio/studio-library-thumbnails.mjs';

const batch={
 bennu:['Asteroid',7517904,'729956f4890a2d21a7b3c7e08b3c400dc03222c0f1b18e12af87818b93faa18e'],
 ceres:['Dwarf planet',5069084,'cfffadc0c8947c7bcf2905616b20a8e3d812c8121329d132438af20db7f3981e'],
 mercury:['Planet',6158408,'01b1d3477320ad712429979197838d30cab0e992bb873bf81bae7cc7633c13fe'],
 vesta:['Asteroid',5898632,'a625041c617bab580a615060560cd8beac05655cffac2b144d77912c4ea8c8c3'],
};
const location={protocol:'https:',hostname:'nasresearch.bio',origin:'https://nasresearch.bio'};

for(const [id,[subcategory,bytes,sha]] of Object.entries(batch)) test(`${id}: reviewed web delivery, taxonomy, natural pose and data sources`,()=>{
 const item=PUBLIC_STUDIO_MODELS.find(m=>m.id===id);
 assert.equal(PUBLIC_STUDIO_MODELS.filter(m=>m.id===id).length,1);
 assert.equal(item.taxonomy.collection,'astronomy');
 assert.equal(item.taxonomy.subcollection,subcategory);
 assert.equal(item.taxonomy.scale,'planetary');
 assert.equal(item.lighting,'planet-sunlight');
 assert.equal(Boolean(item.viewProfile.modelTilt),id!=='mercury','Mercury already carries its tilt in the GLB');
 assert.equal(item.viewProfile.spinAxis.length,3);
 const {openingDirection,naturalSunPosition}=item.viewProfile;
 for(const vec of [openingDirection,naturalSunPosition]) assert.ok(Math.abs(Math.hypot(...vec)-1)<2e-5);
 const phase=new Vector3(...openingDirection).angleTo(new Vector3(...naturalSunPosition));
 assert.ok(phase>.30&&phase<1.3,`Unexpected natural phase: ${phase}`);
 const record=approvedCdnEntry(item,new URL(item.deliveryURL,location.origin),location);
 assert.equal(record.bytes,bytes);
 assert.equal(record.sha,sha);
 assert.equal(record.key,`models/${id}/${sha}/web.glb`);
 assert.ok(STUDIO_LIBRARY_THUMBNAILS[id].includes('/'+id+'-'));
 assert.match(STUDIO_LIBRARY_THUMBNAILS[id], /-[a-f0-9]{16}\.webp$/);
 assert.ok(item.studioInfo.sources.length);
 for(const s of item.studioInfo.sources) assert.equal(new URL(s.href).protocol,'https:');
});

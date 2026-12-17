import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MILKY_WAY_EDGE_HREF, studioMilkyWayEdgeProfile} from '../../src/lib/anatomy-studio/milky-way-views.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {reserveGuestModel,STUDIO_GUEST_LIMIT} from '../../src/lib/anatomy-studio/guest-preview.mjs';

test('the collection link opens the exact Milky Way side-on preset without altering the default camera',()=>{
 const {searchParams}=new URL(MILKY_WAY_EDGE_HREF,'https://nasresearch.bio');
 const model=PUBLIC_STUDIO_MODELS.find(({id})=>id==='milky-way');
 assert.equal(searchParams.get('model'),model.id);
 const profile=studioMilkyWayEdgeProfile(model.id,searchParams.get('view'),model.viewProfile);
 assert.ok(profile.volumetricGalaxy);
 const [x,y,z]=profile.openingDirection;
 assert.ok(Math.abs(Math.atan2(x,z)*180/Math.PI-22)<1e-10);
 assert.ok(Math.abs(Math.atan2(y,Math.hypot(x,z))*180/Math.PI-1)<1e-10);
 assert.deepEqual(model.viewProfile.openingDirection,[-.0439,.5446,.8375]);
 for(const unset of [null,'','library','EDGE-ON'])
  assert.equal(studioMilkyWayEdgeProfile(model.id,unset,model.viewProfile),null);
 assert.equal(studioMilkyWayEdgeProfile('earth',searchParams.get('view'),model.viewProfile),null);
});

test('guest view links spend no extra slot for another angle of the same model',()=>{
 const all=new Set(['earth','milky-way','sun','saturn']);
 let viewed=[];
 for(const model of ['milky-way','milky-way','earth','sun']){
  const reservation=reserveGuestModel(viewed,model,all);
  assert.equal(reservation.status,'allowed');
  viewed=reservation.models;
 }
 assert.equal(viewed.length,STUDIO_GUEST_LIMIT);
 assert.equal(STUDIO_GUEST_LIMIT,3);
 assert.equal(reserveGuestModel(viewed,'saturn',all).status,'limit');
});

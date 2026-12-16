import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Euler,Quaternion,Vector3} from 'three';
import {earthDirection} from '../../src/lib/anatomy-studio/earth-light.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';

const mars=PUBLIC_STUDIO_MODELS.find(model=>model.id==='mars');
const v=(d)=>new Vector3(...d).normalize();
test('Mars keeps its approved hemisphere and Sun direction in the physical orbit frame',()=>{
 assert.equal(mars.lighting,'planet-sunlight');
 assert.equal(mars.taxonomy.collection,'astronomy');
 assert.equal(mars.taxonomy.scale,'planetary');
 const toBody=new Quaternion().setFromEuler(new Euler(...mars.viewProfile.modelTilt)).invert();
 const camera=v(mars.viewProfile.openingDirection).applyQuaternion(toBody);
 const sun=v(mars.viewProfile.naturalSunPosition).applyQuaternion(toBody);
 assert.ok(camera.distanceTo(v(earthDirection(8,-102)))<1e-8);
 assert.ok(sun.distanceTo(v(earthDirection(19,-126)))<1e-8);
 for(const [latitude,longitude] of [[-14,-69],[18.65,-133.8]]){
  assert.ok(camera.dot(v(earthDirection(latitude,longitude)))>.70);
  assert.ok(sun.dot(v(earthDirection(latitude,longitude)))>.35);
 }
});
test('Mars has only the verified efficient GLB delivery and cites measured and color sources',()=>{
 const location={protocol:'https:',hostname:'nasresearch.bio',origin:'https://nasresearch.bio'};
 const delivery=approvedCdnEntry(mars,new URL(mars.deliveryURL,location.origin),location);
 assert.equal(delivery.bytes,8933984);
 assert.equal(delivery.key,'models/mars/'+mars.sourceSHA256+'/web.glb');
 assert.deepEqual(mars.studioInfo.sources.map(item=>new URL(item.href).hostname),['pds-geosciences.wustl.edu','astrogeology.usgs.gov']);
 assert.match(mars.studioInfo.view,/1×.*color graded/);
});

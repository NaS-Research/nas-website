import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Euler,MeshStandardMaterial,Quaternion,Vector3} from 'three';
import {applyEarthLighting,earthDirection,earthSunPosition} from '../../src/lib/anatomy-studio/earth-light.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';

test("Earth's opening Natural view puts Chicago in sunlight and central Europe beyond sunset",()=>{
 const earth=PUBLIC_STUDIO_MODELS.find(model=>model.id==='earth');
 const toBody=new Quaternion().setFromEuler(new Euler(...earth.viewProfile.modelTilt)).invert();
 const sun=new Vector3(...earth.viewProfile.naturalSunPosition).applyQuaternion(toBody).normalize();
 const chicago=new Vector3(...earthDirection(41.8781,-87.6298));
 const rome=new Vector3(...earthDirection(41.9028,12.4964));
 const opening=new Vector3(...earth.viewProfile.openingDirection).applyQuaternion(toBody).normalize();
 assert.ok(chicago.dot(opening)>.8);
 assert.ok(chicago.dot(sun)>.8);
 assert.ok(rome.dot(opening)>.15);
 assert.ok(rome.dot(sun)<-.025);
});

test('city and cloud layers are different shaders and follow the world Sun under model rotation',()=>{
 const maps={cities:{available:{value:true},texture:{value:null}},clouds:{available:{value:true},texture:{value:null}}};
 const sunlight={current:1};
 const node={getWorldQuaternion:q=>q.setFromAxisAngle(new Vector3(0,1,0),Math.PI)};
 const surface=new MeshStandardMaterial();surface.name='EarthSurfaceDay';
 const clouds=new MeshStandardMaterial({alphaTest:1});clouds.name='EarthCloudPlaceholder';
 for(const m of [surface,clouds]){
  const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <alphamap_fragment>',uniforms:{}};
  applyEarthLighting(m,node,maps,sunlight);
  m.onBeforeCompile(shader);
  m.onBeforeRender();
  const calculated=shader.uniforms.earthLocalSun.value;
  const expected=new Vector3(...earthSunPosition).normalize().applyQuaternion(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),-Math.PI));
  assert.ok(calculated.distanceTo(expected)<1e-10);
  assert.match(shader.fragmentShader,/1\.0-smoothstep\(-0\.23,-0\.025,dot/);
  if(m===surface)assert.match(shader.fragmentShader,/earthNight\(\)\*earthNatural;.*\n\s+totalEmissiveRadiance\+=/);
  else assert.match(shader.fragmentShader,/diffuseColor\.a\*=earthHasMask/);
  sunlight.current=.25;
  m.onBeforeRender();
  assert.equal(shader.uniforms.earthNatural.value,.25);
 }
 assert.equal(clouds.transparent,true);assert.equal(clouds.depthWrite,false);assert.equal(clouds.alphaTest,0);
 assert.notEqual(surface.customProgramCacheKey(),clouds.customProgramCacheKey());
});

test('approved Earth assets stay under 30 MB and all layer URLs are content-addressed',()=>{
 const earth=PUBLIC_STUDIO_MODELS.find(model=>model.id==='earth');
 const context={hostname:'nasresearch.bio',protocol:'https:',origin:'https://nasresearch.bio'};
 const entry=approvedCdnEntry(earth,new URL(earth.deliveryURL,context.origin),context);
 assert.equal(entry.bytes,13313152);
 const layers=Object.values(earth.viewProfile.earthLayers);
 assert.equal(entry.bytes+layers.reduce((sum,x)=>sum+x.bytes,0),14228363);
 for(const layer of layers){
  const u=new URL(layer.url);assert.equal(u.hostname,'d2jscton1nmbq9.cloudfront.net');
  assert.ok(u.pathname.startsWith('/models/earth/'+layer.sha+'/'));
 }
});

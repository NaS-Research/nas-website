import test from 'node:test';
import assert from 'node:assert/strict';
import {molecularViews, molecularFileViews, MOLECULAR_VIEWS} from '../../src/lib/anatomy-studio/molecular-views.mjs';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';

// Metadata and traversal records only. No preview assets, GLBs or catalog additions.
function records() {
  const sourceSHA256='1'.repeat(64);
  const layers={ribbon:'R','ball-stick':'B',surface:'S','space-filling':'V'};
  const spec={layers,equivalent:true,sourceSHA256};
  const asset={sourceSHA256,taxonomy:{scale:'molecular'},viewProfile:{molecularViews:spec}};
  const children=Object.values(layers).map(name=>({name,children:[
    {isMesh:true,geometry:{attributes:{position:{count:3}}},children:[]},
  ]}));
  return {asset,spec,scene:{children}};
}

test('the existing catalog does not infer molecular modes from taxonomy',()=>{
  for (const asset of PUBLIC_STUDIO_MODELS) {
    if (!asset.viewProfile?.molecularViews) assert.equal(molecularViews(asset,null),null);
  }
});

test('each approved representation hides exactly its three counterparts without modifying the scene',()=>{
  const {asset,scene}=records();
  const original=structuredClone(scene);
  const views=molecularViews(asset,scene);
  assert.deepEqual(views.map(v=>v.label),['Ribbon','Ball & Stick','Surface','Space-filling']);
  for (const [i,view] of views.entries()) {
    assert.deepEqual(scene.children.filter(n=>!view.hidden.includes(n.name)),[scene.children[i]]);
  }
  assert.deepEqual(scene,original);
  assert.equal(MOLECULAR_VIEWS[0].id,'ribbon');
});

test('malformed or unreviewed bundles are rejected before rendering',()=>{
  for (const change of [
    ({asset})=>asset.taxonomy.scale='organ',
    ({asset})=>asset.viewProfile.proteinContext={},
    ({spec})=>spec.equivalent=false,
    ({spec})=>spec.sourceSHA256='2'.repeat(64),
    ({spec})=>delete spec.layers.surface,
    ({spec})=>spec.layers.ribbon=spec.layers.surface,
    ({scene})=>scene.children.pop(),
    ({scene})=>scene.children.push(scene.children[0]),
    ({scene})=>scene.children[0].children.push(scene.children.pop()),
    ({scene})=>scene.children[1].children.length=0,
    ({scene})=>scene.children[1].children[0].geometry.attributes.position.count=0,
    ({scene})=>scene.children.push(scene.children[0].children[0]),
  ]) {
    const data=records();
    change(data);
    assert.throws(()=>molecularViews(data.asset,data.scene),/reviewed model/,String(change));
  }
});

test('only distinct alternate files enable the selector, in the shared order',()=>{
  const ribbon={sourceSHA256:'1'.repeat(64),deliveryURL:'/r.glb'};
  const surface={sourceSHA256:'2'.repeat(64),deliveryURL:'/s.glb'};
  const modes=files=>molecularFileViews({...ribbon,viewProfile:{molecularFiles:files}});
  assert.equal(modes(undefined),null);
  assert.equal(modes({ribbon}),null);
  assert.equal(modes({surface}),null);
  assert.equal(modes({ribbon,surface:{...surface,deliveryURL:ribbon.deliveryURL}}),null);
  assert.equal(modes({ribbon,surface:{...surface,sourceSHA256:ribbon.sourceSHA256}}),null);
  assert.deepEqual(modes({surface,ribbon}).map(v=>v.id),['ribbon','surface']);
  for(const asset of PUBLIC_STUDIO_MODELS.filter(m=>m.viewProfile?.molecularFiles)){
    assert.deepEqual(molecularFileViews(asset),MOLECULAR_VIEWS);
  }
});

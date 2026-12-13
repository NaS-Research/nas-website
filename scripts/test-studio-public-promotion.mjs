import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync}from'node:fs';
import {createHash} from 'node:crypto';
import {PUBLIC_STUDIO_ORGANS,PUBLIC_STUDIO_MODELS,PUBLIC_ADDITIONS_SHA256,PUBLIC_STUDIO_RELEASE}from'../src/lib/anatomy-studio/public-registry.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '../src/lib/anatomy-studio/studio-library-thumbnails.mjs';
import {PRIVATE_STUDIO_MODELS}from'../src/lib/anatomy-studio/studio-model-catalog.mjs';
import {publicStudioHostAllowed,createOrganLoader}from'../src/lib/anatomy-studio/loader.mjs';
const ids=['internal-heart-cutaway','normal-rbc','lymphocyte','eosinophil','bronchial-tree','platelet-resting','platelet-activated','alveolar-acinus'];
test('only exact eight pinned additions promoted, original private records are untouched',()=>{
 assert.deepEqual(Object.keys(PUBLIC_ADDITIONS_SHA256),ids);
 for (const id of ids) {
  const published = PUBLIC_STUDIO_ORGANS.find(model => model.id === id);
  const original = PRIVATE_STUDIO_MODELS.find(model => model.id === id);
  assert.notEqual(published, original);
  assert.notEqual(published.sourceSHA256, original.sourceSHA256);
  assert.equal(published.sourceSHA256, PUBLIC_ADDITIONS_SHA256[id]);
  assert.equal(published.deliveryURL, `/studio/anatomy/nas/${id}-${published.sourceSHA256.slice(0,16)}.glb`);
  assert.equal(published.byteBudget, published.bytes);
  assert.ok(published.bytes <= 6_000_000);
  assert.equal(published.structures, original.structures);
  assert.equal(published.thumbnailURL, original.thumbnailURL);
  assert.equal(published.preserveMaterials, true);
  assert.equal(published.publicationApproved, true);
  assert.equal(published.rights.publicWebsiteUseAuthorized, true);
  assert.equal(original.publicationApproved, false);
  assert.equal(original.deliveryScope, 'loopback-admin-only');
 }
 assert.equal(PUBLIC_STUDIO_RELEASE.scientificValidationClaimed,false);
 for(const id of ['neutrophil','monocyte','sickled-rbc','basophil','artery','macrophage'])assert(!PUBLIC_STUDIO_ORGANS.some(a=>a.id===id));
});
test('public labels are 17 distinct entries with preserved heart constraints',()=>{
 assert.deepEqual(PUBLIC_STUDIO_ORGANS.map(x=>x.label),['Alveoli','Brain','Bronchial tree','Eosinophil','Eye','Heart','Heart cutaway','Intestine','Kidneys','Liver','Lungs','Lymphocyte','Pancreas','Platelet (resting)','Platelet (activated)','Red blood cell','Skin']);
 const a=PUBLIC_STUDIO_ORGANS.find(a=>a.id==='internal-heart-cutaway');assert.equal(a.viewMode,'front-cutaway-orbit');assert.equal(a.viewProfile.enableZoom,false);assert.equal(a.viewProfile.enablePan,false);
});
test('only known production and same-project PR preview hosts pass',()=>{
 for(const h of ['nasresearch.bio','www.nasresearch.bio','127.0.0.1','localhost','[::1]','deploy-preview-123--nasresearch.netlify.app'])assert(publicStudioHostAllowed(h),h);
 for(const h of ['elsewhere.invalid','nasresearch.bio.evil.test','deploy-preview-123--other.netlify.app','deploy-preview-123--nasresearch.netlify.app.evil.test','deploy-preview-0--nasresearch.netlify.app','nasresearch.netlify.app'])assert(!publicStudioHostAllowed(h),h);
});
test('legacy private Studio route remains absent from the public website',()=>{
 assert.equal(existsSync(new URL('../src/app/studio/anatomy',import.meta.url)),false);
});
test('public preview still rejects cross-origin model URLs before fetching',async()=>{
 globalThis.window={location:{origin:'https://deploy-preview-123--nasresearch.netlify.app',hostname:'deploy-preview-123--nasresearch.netlify.app'}};let fetches=0;const events=[];const loader=createOrganLoader({fetcher:async()=>{fetches++;},parse:async()=>({}),dispose:()=>{},notify:e=>events.push(e)});
 await loader.load({...PUBLIC_STUDIO_ORGANS[0],deliveryURL:'https://elsewhere.invalid/model.glb'});assert.equal(fetches,0);assert.equal(events.at(-1).status,'error');delete globalThis.window;
});

test('public library thumbnails are complete, fingerprinted and separate from shared stills', () => {
 const ids = PUBLIC_STUDIO_MODELS.map(({id}) => id);
 assert.deepEqual(Object.keys(STUDIO_LIBRARY_THUMBNAILS).sort(), ids.sort());
 for (const {id, thumbnailURL} of PUBLIC_STUDIO_MODELS) {
  const url = STUDIO_LIBRARY_THUMBNAILS[id];
  const bytes = readFileSync(new URL('../public' + url, import.meta.url));
  const fingerprint = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  assert.equal(url, `/studio/anatomy/library-thumbnails/${id}-${fingerprint}.webp`);
  assert.notEqual(url, thumbnailURL);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
 }
});

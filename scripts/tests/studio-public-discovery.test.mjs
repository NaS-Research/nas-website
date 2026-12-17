import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {PRIVATE_STUDIO_MODELS} from "../../src/lib/anatomy-studio/studio-model-catalog.mjs";
import {PUBLIC_STUDIO_MODELS} from "../../src/lib/anatomy-studio/public-registry.mjs";
import {publicStudioMetadata,publicStudioSearchRecords} from "../../src/lib/anatomy-studio/public-model-discovery.mjs";

test("Studio discovery matches the public guest allowlist and returns no mesh data",()=>{
 const approved=PUBLIC_STUDIO_MODELS.filter(model=>model.deliveryScope==="nas-public-website" && model.deliveryApproved===true && model.publicationApproved===true && model.rights?.publicWebsiteUseAuthorized===true).map(model=>model.id).sort();
 const expected=approved.filter(id=>id!=="human-wrist-cutaway");
 const discoverable=publicStudioSearchRecords.map(row=>new URL(row.href,"https://nasresearch.bio").searchParams.get("model")).sort();
 assert.deepEqual(discoverable,expected);
 assert.ok(discoverable.length>45);
 assert.ok(publicStudioSearchRecords.every(row=>Object.keys(row).sort().join(",")==="category,description,href,keywords,title"));
 for(const {id} of PRIVATE_STUDIO_MODELS.filter(model=>!approved.includes(model.id))) {
  assert.equal(publicStudioMetadata(id).alternates.canonical,"https://nasresearch.bio/institute/3d-studio");
 }
});

test("Ganymede uses its own verified CDN poster and canonical URL across social tags",()=>{
 const page=publicStudioMetadata("ganymede");
 assert.equal(page.title,"Ganymede | NaS 3D Studio");
 assert.equal(page.alternates.canonical,"https://nasresearch.bio/institute/3d-studio?model=ganymede");
 assert.equal(page.openGraph.url,page.alternates.canonical);
 assert.equal(page.openGraph.title,page.title);
 assert.equal(page.twitter.title,page.title);
 assert.match(page.openGraph.images[0].url,/^https:\/\/d2jscton1nmbq9\.cloudfront\.net\/models\/ganymede\/[a-f0-9]{64}\/poster\.jpg$/);
 assert.equal(page.twitter.images[0].url,page.openGraph.images[0].url);
 assert.match(page.openGraph.images[0].alt,/Ganymede/);
});

test("all guest catalogue share images represent their model, with valid bundled paths",()=>{
 for(const {href,title} of publicStudioSearchRecords) {
  const id=new URL(href,"https://nasresearch.bio").searchParams.get("model");
  const metadata=publicStudioMetadata(id);
  const {url,alt}=metadata.openGraph.images[0];
  assert.equal(metadata.title,title+" | NaS 3D Studio");
  assert.equal(alt,id==="atorvastatin-tablet"?"Opposite faces of one generic atorvastatin 10 mg tablet, marked A 53 and 10":title+" in NaS 3D Studio",id);
  if(url.startsWith("/")) assert.ok(fs.existsSync(new URL("../../public"+url,import.meta.url)),id);
 }
});

test("bad, repeated, and nonpublic IDs get the safe unparameterized Studio card",()=>{
 const fallback=publicStudioMetadata();
 for(const id of ["unknown","constructor","ganymede\n","ganymede&extra=x",["ganymede","titan"],"../ganymede","Ganymede",""]) {
  assert.deepEqual(publicStudioMetadata(id),fallback);
 }
 assert.equal(fallback.alternates.canonical,"https://nasresearch.bio/institute/3d-studio");
 assert.ok(fs.existsSync(new URL("../../public"+fallback.openGraph.images[0].url,import.meta.url)));
});

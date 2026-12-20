import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PATH,entry,sections,readProgress,resumeHref,destination,glossaryPath} from "../../src/app/learn/withdrawal-reflex/catalog.mjs";
import {publicLearningModules} from "../../src/lib/publicLearningModules.mjs";
import {instituteReturnPath,instituteToolPath} from "../../src/lib/auth/institute-access.mjs";

const data = name => JSON.parse(readFileSync(new URL("../../src/app/learn/withdrawal-reflex/"+name+".json",import.meta.url)));
const terms=data("entries"), lessons=data("lessons"), bank=data("questions");

test("The withdrawal reflex is discoverable and resumes through Institute sign-in",()=>{
 assert.ok(publicLearningModules.some(item=>item.href===entry.href));
 assert.equal(instituteToolPath(PATH),true);
 assert.deepEqual(lessons.map(l=>l.key),sections);
 sections.forEach((section,last)=>{
  const href=PATH+"#"+section;
  assert.equal(instituteReturnPath(href),href);
  assert.equal(resumeHref(readProgress(JSON.stringify({last}))),href);
 });
 assert.equal(resumeHref(readProgress('{"last":"constructor"}')),PATH);
 assert.deepEqual(readProgress("invalid").attempts,{});
});
test("Each lesson has three choices of question per topic",()=>{
 assert.equal(bank.length,sections.length*6*3);
 assert.equal(new Set(bank.map(row=>row[0])).size,bank.length);
 for(const row of bank){
  assert.equal(row.length,5);
  assert.equal(new Set(row.slice(1,4)).size,3);
  assert.ok(row.every(s=>s.trim()));
 }
});
test("Lesson vocabulary opens a student directory with its term, or a published entry",()=>{
 const names=new Set(terms.map(t=>t.term));
 assert.equal(names.size,terms.length);
 for(const l of lessons)for(const word of l.terms.split("|"))assert.ok(names.has(word),word);
 for(const t of terms){
  const dest=new URL(destination(t),"https://nasresearch.bio");
  assert.equal(dest.origin,"https://nasresearch.bio");
  assert.notEqual(dest.pathname,"/institute/medical-terminology");
  if(t.entry)continue;
  assert.equal(dest.pathname,t.id==="thermal-burn"?"/institute/conditions-library":
    t.id==="withdrawal-reflex"?"/institute/clinical-signs":glossaryPath);
  assert.equal(dest.searchParams.get("q"),t.term);
 }
});
test("Only reviewed lesson recordings with transcripts can appear in the player",()=>{
 const tracks=data("narration");
 const ids=Object.keys(tracks);
 if(!ids.length)return;
 assert.deepEqual(ids.sort(),[...sections].sort());
 for(const lesson of lessons){
  const track=tracks[lesson.key];
  assert.ok(track.transcript.startsWith(lesson.title+"."));
  assert.ok(track.src.startsWith(PATH+"/"));
  assert.ok(track.src.endsWith(".mp3"));
  assert.ok(readFileSync(new URL("../../public"+track.src,import.meta.url)).length>0);
 }
 assert.equal(new Set(Object.values(tracks).map(track=>track.src)).size,sections.length);
});

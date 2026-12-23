import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sections} from "../../src/app/learn/heart/catalog.mjs";
import {lessons} from "../../src/app/learn/heart/course.mjs";

const read=file=>readFileSync(new URL("../../src/app/learn/heart/"+file,import.meta.url),"utf8");
const tracks=JSON.parse(read("narration.json"));

test("the four private heart recordings match their lessons in order",()=>{
  assert.deepEqual(Object.keys(tracks),sections);
  assert.equal(new Set(Object.values(tracks).map(t=>t.sha256)).size,4);
  sections.forEach((id,index)=>{
    assert.equal(tracks[id].transcript.split("\n")[0],lessons[index].title+".");
    assert.ok(tracks[id].bytes>0);
    assert.match(tracks[id].sha256,/^[a-f0-9]{64}$/);
    assert.doesNotMatch(tracks[id].transcript,/https?:|<audio|check your understanding/i);
  });
});

test("member checks apply to the page, transcripts and media",()=>{
  assert.match(read("page.jsx"),/if\(!client\) notFound\(\);[\s\S]+await releasedNarration/);
  const route=read("narration/[lesson]/route.js");
  assert.match(route,/if\(!client\) return deny\(\);[\s\S]+learn_lesson_narration/);
  assert.match(route,/private, no-store/);
  assert.match(route,/transcripts\[lesson\]\.sha256/);
  assert.match(read("releasedNarration.js"),/import "server-only"/);
  assert.doesNotMatch(read("Journey.jsx")+read("Worksheet.jsx"),/narration\.json|NAS_HEART_REVIEW_AUDIO|<audio|autoPlay/i);
});

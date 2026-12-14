// Run with node --experimental-loader ./scripts/learning-catalog-loader.mjs --test scripts/test-respiratory.mjs
import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createSearchIndex, searchPublicIndex} from "../src/lib/site-search/engine.mjs";
import {publicSearchIndex} from "../src/lib/site-search/catalog.mjs";
import {learningLevelLabel, learningLevels} from "../src/lib/learningLevels.mjs";
import {entry, PATH, sections, levelNames, TITLE, lessonNumber, lessonPosition, lessonProgress} from "../src/app/learn/respiratory/catalog.mjs";
import {classes, landmarks, readings, references, films, watch} from "../src/app/learn/respiratory/course.mjs";
import {breathAt, ventilation, remainingFraction, exchangeGas} from "../src/app/learn/respiratory/physics.mjs";
import {recallMatches} from "../src/app/learn/respiratory/on-site-questions.mjs";
import {buildPractice, buildModulePractice} from "../src/app/learn/respiratory/questions.mjs";
import {cues, transcript, lungCues, lungTranscript} from "../src/app/learn/respiratory/captions.mjs";
import {initial, levels, STORAGE_KEY, anchor, parseAnchor, readProgress, summary, parseModuleAnchor, readModuleProgress, moduleProgressSummary, mutate, changeActivity, changeAnswer, checkState} from "../src/app/learn/respiratory/progress.mjs";
import {publicLearningModules} from "../src/lib/publicLearningModules.mjs";
import {orderLearningEntries} from "../src/lib/learningCatalogOrder.mjs";
import {anatomyLessons} from "../src/data/anatomyLessons.js";
import {pharmacyModules} from "../src/data/pharmacyModules.js";
import {pharmacyLessons} from "../src/data/pharmacyLearning.js";
import {asthmaModule} from "../src/data/modules/asthma.js";
import {chronicObstructivePulmonaryDiseaseModule as copd} from "../src/data/modules/chronicObstructivePulmonaryDisease.js";

const practice = buildPractice();
const flat = level => Object.values(practice[level]).flat();
const rows = levels.flatMap(flat);
const roundtrip = data => readProgress(JSON.stringify(data), practice);

test("The released module is discoverable and no longer gated", () => {
  const directory = new URL("../src/app/learn/", import.meta.url);
  const page = readFileSync(new URL("respiratory/page.jsx", directory), "utf8");
  const library = readFileSync(new URL("library/page.jsx", directory), "utf8");
  assert.doesNotMatch(page, /notFound|respiratoryPreview|index: false/);
  assert.match(page, /canonical: entry.href/);
  assert.match(library, /entries=\{publicLearningModules\}/);
  assert.equal(publicLearningModules.filter(item => item.href === PATH).length, 1);
  const legacyPaths = new Set([
    "/learn/pharmacy/review",
    ...pharmacyLessons.map(lesson => "/learn/pharmacy/" + lesson.slug),
    ...pharmacyModules.map(module => "/learn/pharmacy/modules/" + module.slug),
  ]);
  assert.ok(publicLearningModules.every(module => module.type === "Module" && !legacyPaths.has(module.href)));
  const libraryIndex = createSearchIndex(publicLearningModules.map(module => ({
    ...module, category:module.subject, keywords:module.topics,
  })));
  assert.equal(searchPublicIndex(libraryIndex, "lungs")[0]?.href, PATH);
  assert.deepEqual(searchPublicIndex(libraryIndex, "NAPLEX preparation"), []);
  assert.equal(publicSearchIndex.filter(item => item.href === PATH).length, 1);
});

test("One result under the existing Pulmonary Conditions subject", () => {
  assert.equal(entry.title,TITLE);
  assert.equal(entry.href,PATH);
  const library = [
    ...pharmacyModules.map(m=>({title:m.title,description:m.description,topics:m.topics||[],href:"/learn/pharmacy/modules/"+m.slug,subject:m.area||"Foundations",type:"Module"})),
    ...pharmacyLessons.map(m=>({title:m.title,description:m.description,topics:[],href:"/learn/pharmacy/"+m.slug,subject:m.collection,type:"Study guide"})),
  ];
  assert.equal(entry.subject,pharmacyModules.find(m=>m.slug==="asthma").area);
  assert.ok(!library.some(row=>row.href===PATH || row.title===TITLE));
  const matches=orderLearningEntries([entry,...library],{query:"Respiratory"});
  assert.ok(matches.slice(0,12).includes(entry));
  assert.equal(matches.filter(row=>row.href===PATH).length,1);
  for (const query of ["Respiratory","Respiratory system","Diaphragm","gas exchange","respiratory physiology","bronchial tree",TITLE]) {
    const found = orderLearningEntries([entry], {query,type:"Module",subject:"Pulmonary Conditions"});
    assert.deepEqual(found,[entry]);
  }
  assert.deepEqual(orderLearningEntries([entry], {subject:"Across pharmacy"}),[]);
});

test("The public module lists one path and legacy route IDs stay valid", () => {
  assert.equal(learningLevelLabel, "Learning level");
  assert.deepEqual(Object.entries(levelNames), [
    ["school", "Foundations"], ["undergraduate", "Undergraduate"], ["graduate", "Graduate"]
  ]);
  assert.deepEqual(Object.keys(learningLevels), levels);
  assert.match(learningLevels.school.audience, /middle and high school/i);
  assert.match(learningLevels.graduate.audience, /master’s and doctoral/i);
  assert.equal(entry.detail, "4 lessons");
  assert.deepEqual(sections, ["airways", "ventilation", "exchange", "case"]);
  assert.deepEqual(sections.map((_, i) => lessonNumber(i)), ["01", "02", "03", "04"]);
  assert.equal(lessonPosition(1), "Lesson 2 of 4");
  assert.equal(lessonProgress(2), "2 of 4 lessons visited");
  assert.deepEqual(levels.map(id => flat(id).length), [5, 6, 7]);
  for (const [id, name] of Object.entries(levelNames)) {
    assert.ok(!entry.description.includes(name));
    assert.deepEqual(orderLearningEntries([entry], {query: name}), []);
    for (const section of [...sections, "review"]) {
      assert.equal(anchor(id, section), "#" + id + "/" + section);
      assert.deepEqual(parseAnchor(anchor(id, section)), {level:id, section});
    }
  }
});

test("Version 1 bookmark, Continue, submitted answers, draft, retry and settings survive a label change", () => {
  // Synthetic three-level record made with 90ce204d4df6, before the labels changed.
  const raw = readFileSync(new URL("./fixtures/respiratory-progress-v1.json", import.meta.url), "utf8");
  assert.equal(STORAGE_KEY, "nas.learn.preview.respiratory.v1");
  const loaded = readProgress(raw, practice);
  assert.deepEqual(loaded, JSON.parse(raw));
  assert.deepEqual(roundtrip(loaded), loaded);
  // The overview selection and the most recent lesson may be different.
  assert.equal(levelNames[loaded.level], "Graduate");
  assert.deepEqual(summary(readProgress(raw)), {
    href: "/learn/respiratory#school/ventilation", level: "school",
    last: "ventilation", visited: 2, saved: true
  });
  assert.deepEqual(levels.map(id => summary(loaded, id).last), ["ventilation","exchange","case"]);
  assert.deepEqual(levels.map(id => checkState(loaded.tracks[id], flat(id)).reviewed), [1,0,1]);
  assert.equal(loaded.tracks.school.practices.dome.attemptNumber,1);
  assert.equal(loaded.tracks.undergraduate.practices.gradient.submitted,false);
  assert.equal(loaded.tracks.graduate.activity.tau,2);
});

test("One module, four lessons, three distinct sets of learning objectives, case prompts and sources", () => {
  assert.equal(landmarks.length,5);
  const lungs=anatomyLessons.find(lesson=>lesson.id==="lungs");
  assert.deepEqual(lungs.steps.map(step=>step[0]),["Ventilate","Exchange","Exhale"]);
  assert.deepEqual(levels,["school","undergraduate","graduate"]);
  assert.deepEqual(Object.keys(classes),Object.keys(levelNames));
  for (const level of levels) {
    assert.deepEqual(Object.keys(practice[level]), sections);
    for (const field of ["objectives","headings","intro","prompts"]) assert.equal(classes[level][field].length,4);
    assert.ok(landmarks.every(point => point.info[levels.indexOf(level)].length > 30));
    for (const group of readings[level]) {
      assert.ok(group.length >= 2);
      for (const key of group) assert.match(references[key][2],/^https:\/\//);
    }
  }
  for (const field of ["objectives","headings","intro","prompts"]) {
    assert.equal(new Set(levels.flatMap(level => classes[level][field])).size,12);
  }
});

test("The shared overview shows one lung image without an artwork switcher", () => {
  const source = readFileSync(new URL("../src/app/learn/respiratory/Journey.jsx", import.meta.url), "utf8");
  const figure = source.match(/<figure className="rs-hero-figure">([\s\S]*?)<\/figure>/)?.[1];
  assert.ok(figure);
  assert.equal(figure.match(/<img\b/g)?.length, 1);
  assert.match(figure, /src=\{art\.lungs\}/);
  assert.match(figure, /alt="[^"]*lungs[^"]*"/i);
  assert.doesNotMatch(figure, /<Tree|<Switches|<button|<figcaption|<select|<a\b|tabIndex/);
  assert.doesNotMatch(source, /Compare anatomy/);
});

test("The airway stops use the published acinus and gas exchange keeps its barrier cutaway", () => {
  for (const [asset,expected] of [
    ["air-blood-barrier.webp", "417aa52e8d681d1dfe1a59e33631fdde0af610d1c5bf27caa641a2ba02212386"],
  ]) {
    const bytes = readFileSync(new URL("../src/app/learn/respiratory/"+asset, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected);
  }
  const airways = readFileSync(new URL("../src/app/learn/respiratory/Airways.jsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/app/learn/respiratory/page.jsx", import.meta.url), "utf8");
  assert.match(page, /HOME_MODEL_ROSTER\.find\(model => model\.id === "alveolar-acinus"\)/);
  assert.match(airways, /<InlineModelPreview[^>]+asset=\{acinus\.asset\}/);
  assert.match(airways, /<img src=\{acinus\.image\}/);
  assert.doesNotMatch(airways, /art\.route/);
  assert.deepEqual(landmarks.slice(-2).map(({name,x,y})=>[name,x,y]), [
    ["Bronchioles",26,20.5], ["Alveoli",70,74.2]
  ]);
});

test("Original full English film, ordered captions, and chapter text preserve every cue", () => {
  assert.equal(watch(films.tree), "https://www.youtube.com/watch?v=dzYbrbnu4lc");
  assert.deepEqual(Object.values(films).map(f=>f.id),["dzYbrbnu4lc","kxq-MxuYT0E","28zwXoBpzsw","QtJ11zS1uHQ"]);
  assert.equal(cues.length,50);
  cues.forEach(([start,end,words],i) => {
    assert.ok(start >= (i ? cues[i-1][1] : 0) && start < end && end <= 195250 && words.length);
  });
  assert.equal(transcript.map(c=>c.text).join(" "),cues.map(c=>c[2]).join(" "));
  assert.ok(transcript.some(c=>c.seconds===39) && transcript.some(c=>c.seconds===88));
  assert.equal(createHash("sha256").update(JSON.stringify(cues)).digest("hex"),"33574590f03d45ae19deeee6fbf98e9fd4a6702e7b6404c3ae6e11d8b9ae4ffe");
});

test("Companion chapter links match the 66-cue English master", () => {
  assert.equal(lungCues.length,66);
  lungCues.forEach(([start,end,words],i) => {
    assert.ok(start >= (i ? lungCues[i-1][1] : 0) && start < end && end <= 197667 && words.length);
  });
  assert.equal(lungTranscript.map(c=>c.text).join(" "),lungCues.map(c=>c[2]).join(" "));
  assert.ok([76,102,139].every(t=>lungTranscript.some(c=>c.seconds===t)));
  assert.equal(createHash("sha256").update(JSON.stringify(lungCues)).digest("hex"),"066be533deedff38c3ec4a3e25d92497a6d8a44cea1ca34cc156cbc8e841c224");
});

test("Seven original NaS items preserve canonical answers, choices, explanations and source anchors", () => {
  const bank = rows.filter(q=>q.reviewHref);
  assert.deepEqual(bank.map(q=>q.id).sort(),["asthma-004","copd-001","copd-005","copd-006","copd-007","copd-010","copd-030"]);
  for (const q of bank) {
    const source = q.id.startsWith("copd") ? copd : asthmaModule;
    const original = source.questionBank.find(row=>row.id===q.id);
    assert.equal(q.question,original.question);
    assert.deepEqual([...q.choices].sort(),[...original.choices].sort());
    assert.equal(q.choices[q.answer],original.choices[original.answer]);
    assert.equal(q.rationale,original.rationale);
    assert.equal(q.reviewHref,"/learn/pharmacy/modules/"+source.slug+original.reviewHref);
    assert.ok(source.submodules.some(s=>"#"+s.slug===original.reviewHref));
  }
});

test("Every distractor has specific feedback, all practice answers can be checked and retried", () => {
  assert.deepEqual(levels.map(id=>flat(id).length),[5,6,7]);
  assert.equal(new Set(rows.map(q=>q.id)).size,18);
  for (const id of levels) {
    let state = {...initial(),level:id};
    for (const q of flat(id)) {
      assert.equal(q.choices.length,q.why.length);
      assert.equal(new Set(q.choices).size,q.choices.length);
      for (let i=0;i<q.choices.length;i++) {
        assert.equal(Boolean(q.why[i]),i!==q.answer, q.id + " choice " + i);
        state = roundtrip(changeAnswer(state,q,i));
        assert.equal(state.tracks[id].practices[q.id].submitted,false);
        state = roundtrip(changeAnswer(state,q,i,true));
        assert.deepEqual(checkState(state.tracks[id],[q]),{reviewed:1,correct:Number(i===q.answer),total:1});
        state = roundtrip(changeAnswer(state,q,null));
        assert.equal(checkState(state.tracks[id],[q]).reviewed,0);
      }
      state = roundtrip(changeAnswer(state,q,q.answer,true));
    }
    assert.equal(checkState(state.tracks[id],flat(id)).correct,flat(id).length);
    assert.ok(!JSON.stringify(state).match(/"(completed|score|grade|mastery|userId)"\s*:/));
  }
});

test("Progress survives a round trip per level, with a shared bookmark and last visited lesson", () => {
  let state = initial();
  assert.equal(summary(state).last,undefined);
  state = mutate(state,"save",{saved:true});
  levels.forEach((level,i) => {
    state.level=level;
    const section=sections[i], q=flat(level)[0];
    state=mutate(state,"progress",{section});
    state=mutate(state,"progress",{section});
    state=changeActivity(state,{node:i,gas:"co2",phase:i*25,film:"lungs"});
    state=changeAnswer(state,q,q.answer,true);
    state=roundtrip(state);
    assert.equal(summary(state).visited,1);
    assert.equal(summary(state).href, PATH+anchor(level,section));
    assert.deepEqual(parseAnchor(anchor(level,section)),{level,section});
    assert.ok(summary(state).saved);
  });
  state = mutate(state,"save",{saved:false});
  for (const [i,id] of levels.entries()) {
    assert.equal(summary(state,id).last,sections[i]);
    assert.equal(state.tracks[id].activity.node,i);
    assert.equal(state.tracks[id].activity.film,"lungs");
    assert.equal(checkState(state.tracks[id],flat(id)).correct,1);
  }
  assert.equal(summary(state).saved,false);
  assert.equal(summary(state).level,"graduate");
  assert.throws(()=>mutate(state,"progress",{section:"not-a-lesson"}));
  assert.throws(()=>mutate(state,"progress",{completed:true}));
  assert.throws(()=>mutate(state,"save",{saved:1}));
  assert.throws(()=>changeAnswer(state,flat("graduate")[0],-1,true));
});

test("Damaged, reordered or outdated records cannot set completion or replace published choices", () => {
  for (const input of ["", "null", "[]", "x", "{", '{"version":2}', "a".repeat(150001)]) {
    assert.deepEqual(readProgress(input,practice),initial());
  }
  for (const hash of ["#other", "#graduate/invented", "#school/case/more", "#constructor", "#school/__proto__"]) assert.equal(parseAnchor(hash),null);
  for (const patch of [
    q=>q.version="wrong", q=>q.order[0].choices.reverse(), q=>q.order[0].choices[0]="changed", q=>q.answers.route=20,
    q=>q.order=[null], q=>q.order=[], q=>q.answers.injected=0,
  ]) {
    const original = flat("school")[0];
    const state = structuredClone(changeAnswer(initial(),original,1,true));
    const row=state.tracks.school;
    patch(row.practices.route);
    row.progress={visited:["case","case","invented"],lastSection:"case",completed:true};
    row.activity={phase:130,gas:"ar",unit:"fake",tau:-3,node:9,tidal:99,tenths:41};
    assert.deepEqual(roundtrip(state).tracks.school,{progress:{visited:["case"],lastSection:"case"},activity:{},practices:{},notes:{}});
  }
});

test("Quiet breathing uses the approved BioBank mesh derivative without an independent media clock", () => {
  const bytes = readFileSync(new URL("../src/app/learn/respiratory/quiet-breath.webp", import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), "221cee3c8ac195b9bceaba5b4157cd459f66911e87b901a5314e8856c13d5a66");
  assert.deepEqual([0,25,50,75,100].map(n => breathAt(n).frame), [0,25,50,25,0]);
  const source = readFileSync(new URL("../src/app/learn/respiratory/Mechanics.jsx", import.meta.url), "utf8");
  assert.match(source, /href=\{art\.breathing\}/);
  assert.doesNotMatch(source, /<video|autoplay|setInterval/i);
});

test("The resting illustration can load independently of the animated WebP", () => {
  const dir = new URL("../src/app/learn/respiratory/", import.meta.url);
  const still = readFileSync(new URL("quiet-rest.jpg",dir));
  assert.equal(createHash("sha256").update(still).digest("hex"), "209367bb795e6ef7272e917e7814bfa54b0ec2bc591f4ec5710bc5acd0f1f3b2");
  assert.ok(still.length < 40000);
  const source = readFileSync(new URL("Mechanics.jsx",dir),"utf8");
  assert.match(source, /onError=\{useStill\}/);
  assert.match(source, /href=\{art\.rest\}/);
  assert.match(source, /lung image is static/);
});

test("One full tidal cycle has matching flow direction, pressure and volume at each point", () => {
  assert.deepEqual([0,25,50,75,100].map(n=>breathAt(n).volume),[0,250,500,250,0]);
  for (let i=0;i<=100;i++) {
    const next=breathAt(i);
    assert.equal(next.frame, i <= 50 ? i : 100-i);
    assert.equal(next.frame, breathAt(100-i).frame);
    assert.ok(Math.abs(next.fraction - breathAt(next.frame).fraction)<1e-10);
    assert.equal(next.direction,i%50===0?"still":i<50?"in":"out");
    assert.ok(Math.abs(next.flow+next.pressure*Math.PI/10)<1e-9);
    assert.ok(next.volume>=0 && next.volume<=500);
    if (i) assert.ok(i<=50 ? next.volume>=breathAt(i-1).volume:next.volume<=breathAt(i-1).volume);
    if (i%50===0) assert.equal(next.pressure,0);
  }
});

test("Equal minute ventilation, different alveolar ventilation, model constraints and gas gradients", () => {
  assert.deepEqual(ventilation(500,12),{minute:6,alveolar:4.2,dead:1.8});
  assert.deepEqual(ventilation(250,24),{minute:6,alveolar:2.4,dead:3.6});
  for (const size of [250,300,375,500,600]) {
    const result=ventilation(size,6000/size);
    assert.equal(result.alveolar+result.dead,6);
  }
  assert.throws(()=>ventilation(100,12));
  assert.equal(Math.round(100*remainingFraction(1,2)),61);
  assert.equal(Math.round(100*remainingFraction(1,1)),37);
  assert.equal(Math.round(100*remainingFraction(1,0.5)),14);
  assert.throws(()=>remainingFraction(-1,1));
  const o=exchangeGas("o2"), c=exchangeGas("co2");
  assert.equal(o.air-o.blood,60);
  assert.equal(c.blood-c.air,6);
  assert.deepEqual([o.to,c.to],["Blood","Air sac"]);
});

test("No remote save, scoring endpoint or model download in the local client", () => {
  for(const name of ["Journey.jsx","Mechanics.jsx","Practice.jsx","Airways.jsx","Exchange.jsx","progress.mjs","RespiratoryReturn.jsx"]){
    const source=readFileSync(new URL("../src/app/learn/respiratory/"+name,import.meta.url),"utf8");
    assert.doesNotMatch(source,/\/api\/|fetch\s*\(|\.glb\b|supabase|sendBeacon|\.from\(["']members/);
  }
});

test("One learning path accepts earlier lesson links and resumes with existing browser progress", () => {
  assert.equal(parseModuleAnchor("#exchange"), "exchange");
  for (const id of levels) assert.equal(parseModuleAnchor("#" + id + "/exchange"), "exchange");
  assert.equal(parseModuleAnchor("#school/not-a-lesson"), null);
  const raw = readFileSync(new URL("./fixtures/respiratory-progress-v1.json", import.meta.url), "utf8");
  const legacy = {...JSON.parse(raw), latest: "graduate"};
  const migrated = readModuleProgress(JSON.stringify(legacy), practice);
  assert.equal(migrated.level, "school");
  assert.deepEqual(moduleProgressSummary(migrated), {
    saved: true, last: "case", visited: 4, href: PATH + "#case"
  });
  assert.equal(checkState(migrated.tracks.school, flat("school")).reviewed, 1);
  assert.deepEqual(migrated.tracks.graduate, legacy.tracks.graduate);
  assert.deepEqual(readModuleProgress(JSON.stringify(migrated), practice), migrated);
});

test("The public lessons include on-site question formats and retain saved answers", () => {
  const modulePractice = buildModulePractice();
  const questions = Object.values(modulePractice.school).flat();
  assert.equal(questions.length, 20);
  assert.equal(new Set(questions.map(q => q.id)).size, 20);
  assert.ok(questions.some(q => q.marker));
  assert.ok(questions.some(q => q.kind === "order"));
  assert.ok(questions.some(q => q.origin === "True or false"));
  const term = questions.find(q => q.id === "term-trachea");
  assert.ok(recallMatches(" THE TRACHEA! ", term.accepted));
  assert.ok(!recallMatches("bronchus", term.accepted));
  for (const q of questions.filter(q => q.kind === "order")) {
    assert.deepEqual([...q.correct].sort(), q.steps.map((_, i) => i));
  }
  const raw = readFileSync(new URL("./fixtures/respiratory-progress-v1.json", import.meta.url), "utf8");
  const migrated = readModuleProgress(raw, modulePractice);
  assert.ok(migrated.tracks.school.practices.dome.submitted);
  const answered = changeAnswer(migrated, term, 0, true);
  const reloaded = readModuleProgress(JSON.stringify(answered), modulePractice);
  assert.deepEqual(checkState(reloaded.tracks.school, [term]), {reviewed: 1, correct: 1, total: 1});
});

test("Flashcards are grouped by the four lessons in the public module", () => {
  const cards = JSON.parse(readFileSync(new URL("../src/app/learn/respiratory/study-cards.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(cards), sections);
  const prompts = Object.values(cards).flat();
  assert.equal(new Set(prompts.map(card => card.front)).size, prompts.length);
  for (const lesson of sections) {
    assert.equal(cards[lesson].length, 5);
    assert.ok(cards[lesson].every(card => card.front.trim() && card.back.trim()));
  }
});

test("Related modules rank shared tags and exclude the current and unpublished modules", async () => {
  const {relatedLearningModules} = await import("../src/lib/publicLearningModules.mjs");
  const current = {...entry, recommendationTags: ["ventilation", "gas-exchange"]};
  const item = (title, tags, visibility) => ({
    type: "Module", title, href: "/learn/" + title.toLowerCase(), description: title, recommendationTags: tags, visibility,
  });
  const related = relatedLearningModules(current, [
    current,
    item("Ventilation", ["ventilation", "ventilation"]),
    item("Exchange", ["ventilation", "gas-exchange"]),
    item("Renal", ["kidneys"]),
    item("Draft", ["ventilation", "gas-exchange"], "draft"),
  ]);
  assert.deepEqual(related.map(module => module.title), ["Exchange", "Ventilation"]);
  assert.deepEqual(relatedLearningModules(current, [current]), []);
  assert.deepEqual(Object.keys(related[0]), ["title", "href", "description"]);
});

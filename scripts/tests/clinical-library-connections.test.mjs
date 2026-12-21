import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {conditions, conditionHref, getCondition, searchConditions} from '../../src/app/institute/conditions-library/catalog.mjs';
import {getClinicalExample, findClinicalExamples, directoryHref} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {clinicalReferenceForDrug, drugHref, swellingReports, heartFailureTherapy} from '../../src/data/clinicalConnections.mjs';
import {getCoreDrug} from '../../src/data/drugLibrary.js';
import {reviewedDrugMonographs} from '../../src/data/drugMonographs/index.js';

const hf = getCondition('heart-failure');
const edema = getClinicalExample('peripheral-edema');
const href = directoryHref({}, edema.id);

test('condition and sign resolve uniquely in both directions', () => {
  for (const ids of [conditions.map(c => c.slug),findClinicalExamples('',{}).map(c => c.id)]) {
    assert.equal(ids.length, new Set(ids).size);
  }
  for (const term of ['CHF','HFpEF','peripheral edema']) assert.deepEqual(searchConditions(term), [hf]);
  for (const term of ['oedema','swollen feet','heart failure']) assert.deepEqual(findClinicalExamples(term,{}),[edema]);
  assert.deepEqual(hf.signs.flatMap(sign => sign.href ?? []),[href]);
  assert.deepEqual(edema.associatedConditions.map(c => c.href), [conditionHref(hf.slug)]);
  assert.ok(hf.signs.every(sign => sign.context && sign.title));
});

test('only verified monographs with a reviewed relationship get return links', () => {
  const reports = edema.medicationTriggers.items;
  assert.deepEqual(reports.map(d => d.slug), ['amlodipine','gabapentin']);
  assert.deepEqual(hf.medications.map(d => d.href),[drugHref('furosemide')]);
  for (const drug of [...swellingReports,heartFailureTherapy]) {
    assert.equal(getCoreDrug(drug.slug).slug,drug.slug);
    assert.equal(reviewedDrugMonographs[drug.slug].slug,drug.slug);
    assert.equal(new URL(drug.source.href).hostname,'dailymed.nlm.nih.gov');
    assert.ok(new URL(drug.source.href).searchParams.get('setid'));
    if (drug===heartFailureTherapy) assert.equal(clinicalReferenceForDrug(drug.slug),null);
    else assert.equal(clinicalReferenceForDrug(drug.slug).href,href);
  }
  assert.equal(clinicalReferenceForDrug('amlodipine-benazepril'),null);
  assert.deepEqual(reports.map(d=>d.href),swellingReports.map(d=>drugHref(d.slug)));
});

test('the approved Front image is exact and both states have three distinct angles',()=>{
  const paths=edema.media.views.flatMap(view => [view.asset,view.front,view.side]);
  assert.equal(new Set(paths).size,6);
  for (const asset of paths) {
    const bytes=readFileSync(new URL('../../public'+asset,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  assert.ok(edema.media.views.every(view=>view.alt && view.label));
  assert.equal(edema.media.subject,'foot and ankle');
  assert.deepEqual(edema.media.angles,['Illustration','Front','Side']);
  const approved=readFileSync(new URL('../../public'+edema.media.views[0].front,import.meta.url));
  assert.equal(createHash('sha256').update(approved).digest('hex'),'2c87f94fd75aeae61adccab3931cab68048f2164b2b064c69b5b8c1609eddd5f');
  for (const s of [...paths,edema.media.model,edema.media.cover]) if(s!==edema.media.views[0].front) assert.ok(s.includes('/foot-v06/'));
  assert.match(edema.credit,/Blender Studio/);
  assert.ok(!edema.sources.some(s=>s.href.includes('hubmapconsortium')));
  assert.equal(readFileSync(new URL('../../public'+edema.media.cover,import.meta.url)).toString('ascii',8,12),'WEBP');
  const model=readFileSync(new URL('../../public'+edema.media.model,import.meta.url));
  assert.equal(model.toString('ascii',0,4),'glTF');
  assert.equal(model.readUInt32LE(4),2);
  assert.equal(model.readUInt32LE(8),model.length);
  const gltf=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)));
  assert.equal(gltf.meshes.length,1);
  assert.deepEqual(gltf.meshes[0].extras.targetNames,['Peripheral edema']);
  const [primitive]=gltf.meshes[0].primitives;
  for (const attr of ['POSITION','NORMAL']) {
    const base=gltf.accessors[primitive.attributes[attr]], morph=gltf.accessors[primitive.targets[0][attr]];
    assert.ok(base.count > 0);
    assert.equal(morph.count,base.count);
    assert.equal(morph.type,base.type);
  }
});

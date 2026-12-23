import {hypoglycemia} from '../../src/app/institute/conditions-library/hypoglycemia.mjs';
import {tremor} from '../../src/app/institute/clinical-signs/public-study/tremor.mjs';
import {hypocalcemia as calcium} from '../../src/app/institute/conditions-library/hypocalcemia.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFilters,resultsFor,signNames,categories} from '../../src/app/institute/conditions-library/filters.mjs';
import {heartFailure as hf} from '../../src/app/institute/conditions-library/heart-failure.mjs';
import {trousseau} from '../../src/app/institute/clinical-signs/public-study/trousseau.mjs';
import {edemaCase as edema} from '../../src/app/institute/clinical-signs/public-study/peripheral-edema.mjs';
import {clinicalSegments,definitions,dictionaryLink,studioLinks} from '../../src/components/clinical-library/clinicalTerms.mjs';
import {publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {getCondition} from '../../src/app/institute/conditions-library/catalog.mjs';
import {terminologyVisit} from '../../src/lib/terminologyVisit.mjs';

test('filter and category intersections use actual sign associations and condition aliases',()=>{
  assert.ok(signNames.includes('Peripheral edema'));
  for(const sign of signNames) assert.ok(resultsFor({sign}).length);
  for(const category of categories) assert.ok(resultsFor({category}).every(c=>c.category===category));
  assert.deepEqual(resultsFor({q:'HFpEF',sign:'Peripheral edema',category:hf.category}),[hf]);
  assert.deepEqual(resultsFor({q:'HFpEF',sign:'Nystagmus'}),[]);
  assert.deepEqual(resultsFor({sort:'title-desc'}),resultsFor({}).reverse());
  const byCategory=resultsFor({sort:'category'}).map(c=>c.category);
  assert.deepEqual(byCategory,[...byCategory].sort((a,b)=>a.localeCompare(b)));
  assert.deepEqual(readFilters({q:['1','2'],sort:'unknown',view:'unexpected',sign:'typo',category:'other'}),readFilters());
});

test('reviewed links annotate first mentions with exact text and available public models',()=>{
  const seen=new Set();
  const check=(passage,text,keys)=>{
    const items=clinicalSegments(text,passage);
    assert.equal(items.map(s=>s.text).join(''),text);
    assert.deepEqual(items.flatMap(s=>s.key?[s.key]:[]),keys);
    for(const key of keys) if(!studioLinks[key]) {
      assert.ok(definitions[key].source.startsWith('https://'));
      seen.add(key);
    }
  };
  check(hypoglycemia.overviewPassage,hypoglycemia.overview,['lowGlucose','bloodGlucose']);
  check(hypoglycemia.sections[2].heading,hypoglycemia.sections[2].body,['glucoseInsulin']);
  check('glipizide',hypoglycemia.medications[1].context,['sulfonylurea']);
  check('tremor-intro',tremor.definition,['postural']);
  check('calcium-overview',calcium.overview,['hypocalcemia','blood','ionized']);
  check('calcium-total',calcium.comparison[0].body,['albumin']);
  check(calcium.sections[0].heading,calcium.sections[0].body,['pth']);
  check(calcium.sections[1].heading,calcium.sections[1].body,['symptom']);
  check(calcium.sections[2].heading,calcium.sections[2].body,['millimole','milliequivalent']);
  check('calcitriol',calcium.medications.at(-1).context,['hypoparathyroidism']);
  check('trousseau-intro',trousseau.definition,['spasm','tetany']);
  check('trousseau-context',trousseau.context,['ionized','alkalosis']);
  check('overview',hf.overview,['failure','blood','dyspnea']);
  check('HFrEF',hf.comparison[0].name,['reduced']);
  check('HFpEF',hf.comparison[1].name,['preserved']);
  check('chamber',hf.comparison[0].body,['ventricle']);
  check(hf.sections[0].heading,hf.sections[0].body,['vein','tissue','lungs']);
  check(hf.sections[1].heading,hf.sections[1].body,['echo','ultrasound','ef','mildly','symptom']);
  check('furosemide',hf.medications[0].context,['diuretic','kidneys']);
  check('swelling',edema.definition,['peripheral','tissue']);
  check('pressure',edema.color,['pitting']);
  check('edema-observation',edema.whatToNotice,['tendon']);
  check('thyroid-underactive',getCondition('autoimmune-thyroid-disease').comparison[0].body,['hypothyroidism']);
  check('urgent',edema.context,['dyspnea','chest']);
  check('circulation',edema.associatedConditions[0].detail,['vein']);
  check('amlodipine',edema.medicationTriggers.items[0].detail,['trial']);
  check('gabapentin',edema.medicationTriggers.items[1].detail,['phn','placebo']);
  check('unrelated',hf.overview,[]);
  assert.deepEqual(seen,new Set(Object.keys(definitions)));
  for(const href of Object.values(studioLinks)) assert.equal(publicStudioSearchRecords.filter(m=>m.href===href).length,1);
});

test('dictionary links require the current verified owner navigation grant and a canonical destination',()=>{
  const pathname='/institute/conditions-library/heart-failure';
  const owner={status:'ready',authenticated:true,pathname,footerPath:pathname,footerPreviewLinks:[{href:'/institute/medical-terminology'}]};
  const titles=[
    'Blood',
    'Dyspnea',
    'Vein',
    'Tissue',
    'Echocardiography',
    'Ultrasound',
    'Symptom',
    'Placebo',
    'Heart failure',
    'Ejection fraction',
    'Left ventricle',
    'Heart failure with reduced ejection fraction',
    'Heart failure with preserved ejection fraction',
    'Heart failure with mildly reduced ejection fraction',
    'Diuretic',
    'Peripheral edema',
    'Pitting edema',
    'Chest pain',
    'Clinical trial',
    'Postherpetic neuralgia',
    'Milliequivalent',
    'Millimole',
    'Hypothyroidism',
    'Tendon',
  ];
  const known=titles.map(term=>({term,id:term.toLowerCase().replaceAll(' ','-')}));
  const routed=new Set();
  for(const [key,{readMore}] of Object.entries(definitions)) {
    for(const unverified of [null,{}, {...owner,status:'loading'}, {...owner,authenticated:false},
        {...owner,footerPath:'/another-path'}, {...owner,role:'admin',footerPreviewLinks:[]}]) {
      assert.equal(dictionaryLink(unverified,key),null);
    }
    const href=dictionaryLink(owner,key);
    if (!readMore) {assert.equal(href,null);continue;}
    const url=new URL(href,'https://example.org');
    assert.equal(url.pathname,'/institute/medical-terminology');
    const result=terminologyVisit(known,Object.fromEntries(url.searchParams),()=>assert.fail('unexpected fallback'));
    assert.equal(result.selected,readMore.toLowerCase().replaceAll(' ','-'));
    routed.add(readMore);
  }
  assert.deepEqual(routed,new Set(titles));
});

test('serum calcium intervals use age-specific Mayo values and converted units',()=>{
  assert.deepEqual(calcium.intervals.map(row=>[row.test,row.age,row.mg]),[
    ['Total calcium','18–59 years','8.6–10.0'],['Total calcium','60 years and older','8.8–10.2'],
    ['Ionized calcium','3–23 years','4.83–5.52'],['Ionized calcium','24–97 years','4.57–5.43']]);
  for(const {mg,mmol} of calcium.intervals)
    assert.equal(mg.split('–').map(v=>(Number(v)*10/40.078).toFixed(2)).join('–'),mmol);
  assert.equal(calcium.signs[0].href,'/institute/clinical-signs?case=trousseau-sign-of-latent-tetany');
  assert.deepEqual(calcium.sources.slice(0,2).map(s=>s.href.split('/').at(-1)),['601514','8378']);
});

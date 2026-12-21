import test from 'node:test';
import assert from 'node:assert/strict';
import {readFilters,resultsFor,signNames,categories} from '../../src/app/institute/conditions-library/filters.mjs';
import {heartFailure as hf} from '../../src/app/institute/conditions-library/heart-failure.mjs';
import {clinicalSegments,definitions,dictionaryLink,studioLinks} from '../../src/components/clinical-library/clinicalTerms.mjs';
import {publicStudioSearchRecords} from '../../src/lib/anatomy-studio/public-model-discovery.mjs';
import {terminologyVisit} from '../../src/lib/terminologyVisit.mjs';

test('filter and category intersections use actual sign associations and condition aliases',()=>{
  assert.ok(!signNames.includes('Peripheral edema'));
  assert.ok(hf.signs.every(sign => !sign.href));
  for(const sign of signNames) assert.ok(resultsFor({sign}).length);
  for(const category of categories) assert.ok(resultsFor({category}).every(c=>c.category===category));
  assert.deepEqual(resultsFor({q:'HFpEF',category:hf.category}),[hf]);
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
  check('overview',hf.overview,['failure','blood','dyspnea']);
  check('HFrEF',hf.comparison[0].name,['reduced']);
  check('HFpEF',hf.comparison[1].name,['preserved']);
  check('chamber',hf.comparison[0].body,['ventricle']);
  check(hf.sections[0].heading,hf.sections[0].body,['vein','tissue','lungs']);
  check(hf.sections[1].heading,hf.sections[1].body,['echo','ultrasound','ef','mildly','symptom']);
  check('furosemide',hf.medications[0].context,['diuretic','kidneys']);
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
    'Heart failure',
    'Ejection fraction',
    'Left ventricle',
    'Heart failure with reduced ejection fraction',
    'Heart failure with preserved ejection fraction',
    'Heart failure with mildly reduced ejection fraction',
    'Diuretic',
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

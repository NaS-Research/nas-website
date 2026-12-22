import assert from 'node:assert/strict';
import test from 'node:test';
import {libraryRelations} from '../../src/lib/clinical-relations/library.mjs';
import {conditions,searchConditions} from '../../src/app/institute/conditions-library/catalog.mjs';
import {findClinicalExamples} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {resultsFor} from '../../src/app/institute/conditions-library/filters.mjs';
import {hypoglycemia} from '../../src/app/institute/conditions-library/hypoglycemia.mjs';
import {tremor} from '../../src/app/institute/clinical-signs/public-study/tremor.mjs';
import {dictionaryLink} from '../../src/components/clinical-library/clinicalTerms.mjs';
import {getCoreDrug} from '../../src/data/drugLibrary.js';
test('Unique aliases, associated sign filter and reciprocal canonical detail links',()=>{
 for(const q of ['hypoglycaemia','low blood sugar','low blood glucose']) assert.deepEqual(searchConditions(q),[hypoglycemia]);
 for(const q of ['shaky hands','postural tremor','hand shaking'])assert.deepEqual(findClinicalExamples(q,{}),[tremor]);
 assert.deepEqual(resultsFor({sign:'Tremor'}),[hypoglycemia]);
 const graph=libraryRelations();
 assert.equal(graph.href('sign:tremor','condition','hypoglycemia'),'/institute/conditions-library/hypoglycemia');
 assert.equal(graph.href('condition:hypoglycemia','sign','tremor'),'/institute/clinical-signs?case=tremor');
 assert.deepEqual(graph.related('condition:hypoglycemia').map(i=>i.id),['tremor']);
 for(const [from,id] of [['module:insulin','hypoglycemia'],['module:albuterol','tremor'],['module:insulin','tremor']]){
   assert.deepEqual(graph.related(from),[]);
   assert.ok(graph.related(from,{member:true}).some(i=>i.id===id));
 }
 assert.ok(!graph.queue().some(t=>['sign:tremor','condition:hypoglycemia'].includes(t.key)));
 assert.ok(graph.queue().some(t=>t.key==='sign:wheezing'));
});
test('All medication references have a matching exact profile, label and source',()=>{
 for (const drug of tremor.medicationTriggers.items) {
   assert.equal(getCoreDrug(drug.slug).slug,drug.slug);
   assert.ok(drug.source.href.startsWith('https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='));
   assert.equal(drug.href,'/institute/drug-library/'+drug.slug);
 }
 assert.deepEqual(hypoglycemia.medications.map(i=>i.href),tremor.medicationTriggers.items.slice(0,2).map(i=>i.href));
 assert.ok(!hypoglycemia.medications.some(m=>m.title==='Albuterol'));
 for(const key of ['bloodGlucose','lowGlucose','sulfonylurea','glucoseInsulin','postural']) assert.equal(dictionaryLink(null,key),null)
});

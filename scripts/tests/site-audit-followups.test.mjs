import test from 'node:test';
import assert from 'node:assert/strict';
import words from '../../src/app/learn/withdrawal-reflex/entries.json' with {type:'json'};
import {glossaryMatches} from '../../src/app/institute/medical-terminology/glossary/search.mjs';
import {getRelatedResearch} from '../../src/lib/relatedResearch.mjs';
import {matchesResearchArea,scientificAreaForArticle} from '../../src/data/researchTaxonomy.mjs';

test('Trousseau filter resolves only its published condition', async()=>{
  const {signNames,resultsFor}=await import('../../src/app/institute/conditions-library/filters.mjs');
  const sign=signNames.find(name=>name.includes('Trousseau'));
  assert.ok(sign);
  assert.deepEqual(resultsFor({sign}).map(item=>item.slug),['hypocalcemia']);
  assert.equal(resultsFor({sign,category:'Metabolic conditions'}).length,0);
  assert.deepEqual(resultsFor({sign:'Tremor'}).map(item=>item.slug),['hypoglycemia']);
});
test('public glossary accepts seven exact spelling aliases without adding or exposing terms',()=>{
  const terms=words.filter(term=>term.section==='Medical Terminology');
  assert.equal(terms.length,53);
  for (const alias of ['Aδ fiber','Aδ-fiber','Aδ fibre','a delta fiber']) {
    assert.deepEqual(glossaryMatches(terms,alias).map(t=>t.id),['a-delta-fiber']);
  }
  for (const alias of ['C-FIBER','C fibre']) assert.deepEqual(glossaryMatches(terms,alias).map(t=>t.id),['c-fiber']);
  assert.deepEqual(glossaryMatches(terms,'grey matter').map(t=>t.id),['gray-matter']);
  assert.ok(glossaryMatches(terms,'synapse').length>0);
  assert.equal(glossaryMatches(terms,'example-missing-spelling').length,0);
});
test('scientific card display preserves both Illinois filter facets',()=>{
  const row={area:'Healthcare Operations',scientificArea:'Infectious Disease & Epidemiology'};
  assert.equal(scientificAreaForArticle(row),'Infectious Disease & Epidemiology');
  assert.ok(matchesResearchArea(row,'Healthcare Operations'));
  assert.ok(matchesResearchArea(row,'Infectious Disease & Epidemiology'));
});
test('Related Research uses the public listing release and publication gates',()=>{
  const row=(slug,extra={})=>({slug,title:slug,area:'Oncology',dateISO:'2026-12-21',...extra});
  const candidates=[
    row('public-example'),row('date-only',{dateISO:'2026-12-22'}),
    row('tomorrow',{dateISO:'2026-12-23'}),
    row('later-today',{publishedAt:'2026-12-22T22:00:00Z'}),
    row('hidden-one',{hidden:true}),row('private-one',{private:true}),row('off-index',{listed:false}),
    row('scheduled-one',{publicationStatus:'scheduled'})
  ];
  assert.deepEqual(getRelatedResearch(row('article'),candidates,10,new Date('2026-12-22T21:00:00Z')).map(item=>item.slug),['date-only','public-example']);
});


test('owner audit reuses existing Pharmacy terms and keeps dizziness a symptom', async()=>{
  const {ownerAuditReferences}=await import('../../src/lib/clinical-relations/owner-audit-references.mjs');
  const dictionary=[{id:'clinical-trial',term:'Clinical trial'},{id:'antibody',term:'Antibody'}];
  const items=ownerAuditReferences(dictionary,[]);
  const pharmacy=items.filter(row=>row.uses[0].href.startsWith('/institute/pharmacy-practice#'));
  assert.equal(pharmacy.length,22);
  assert.equal(new Set(items.map(row=>row.key)).size,items.length);
  assert.equal(pharmacy.find(row=>row.key==='symptom:dizziness').kind,'symptom');
  assert.ok(!items.some(row=>['term:clinical-trial','term:antibody'].includes(row.key)));
  assert.ok(!ownerAuditReferences(null,[]).some(row=>row.kind==='term'));
  const existing=[{kind:'term',key:'term:active-ingredient',name:'Active ingredient'}];
  assert.ok(!ownerAuditReferences(dictionary,existing).some(row=>row.key==='term:active-ingredient'));
});

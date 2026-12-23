import test from 'node:test';
import {register} from 'node:module';
import assert from 'node:assert/strict';
import terms from '../../src/app/learn/withdrawal-reflex/entries.json' with {type:'json'};
import {conditions} from '../../src/app/institute/conditions-library/catalog.mjs';
import {findClinicalExamples} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {teaching as albuterol} from '../../src/app/learn/albuterol/course.mjs';
import {teaching as saliva} from '../../src/app/learn/saliva/course.mjs';
import {teaching as meq} from '../../src/app/learn/milliequivalents/course.mjs';
import {teaching as pharmacyPractice} from '../../src/app/learn/pharmacy-practice/course.mjs';
import {teaching as insulin} from '../../src/app/learn/insulin/course.mjs';
import {teaching as lipoproteins} from '../../src/app/learn/lipoproteins/course.mjs';
import {furosemide} from '../../src/data/drugMonographs/furosemide.js';
import {glipizide} from '../../src/data/drugMonographs/glipizide.js';
import {insulinLispro} from '../../src/data/drugMonographs/insulin-lispro.js';
import {glimepiride} from '../../src/data/drugMonographs/glimepiride.js';
import {insulinGlargine} from '../../src/data/drugMonographs/insulin-glargine.js';
import {propranolol} from '../../src/data/drugMonographs/propranolol.js';
import {albuterol as albuterolMonograph} from '../../src/data/drugMonographs/albuterol.js';
import {amlodipine} from '../../src/data/drugMonographs/amlodipine.js';
import {gabapentin} from '../../src/data/drugMonographs/gabapentin.js';
import {calcitriol} from '../../src/data/drugMonographs/calcitriol.js';
import {dapagliflozin} from '../../src/data/drugMonographs/dapagliflozin.js';
import {empagliflozin} from '../../src/data/drugMonographs/empagliflozin.js';
import {celecoxib} from '../../src/data/drugMonographs/celecoxib.js';
import {diltiazem} from '../../src/data/drugMonographs/diltiazem.js';
import {nifedipine} from '../../src/data/drugMonographs/nifedipine.js';
import {alendronate} from '../../src/data/drugMonographs/alendronate.js';
import {calcium} from '../../src/data/drugMonographs/calcium.js';
import {dexlansoprazole} from '../../src/data/drugMonographs/dexlansoprazole.js';
import {esomeprazole} from '../../src/data/drugMonographs/esomeprazole.js';
import {estradiol} from '../../src/data/drugMonographs/estradiol.js';
import {lansoprazole} from '../../src/data/drugMonographs/lansoprazole.js';
import {magnesium_salts} from '../../src/data/drugMonographs/magnesium-salts.js';
import {omeprazole} from '../../src/data/drugMonographs/omeprazole.js';
import {pantoprazole} from '../../src/data/drugMonographs/pantoprazole.js';
import modelInformation from '../../src/lib/anatomy-studio/model-information-records.mjs';
import {coreDrugs} from '../../src/data/drugLibrary.js';
import {cortexPaperSections} from '../../src/data/cortexPaper.js';
import {bbbRelease} from '../../src/data/bbbRelease.js';
import {illinoisPartDResearchNote} from '../../src/data/illinoisPartDResearchNote.mjs';
import {archivedPharmacyPassages} from '../../src/lib/clinical-relations/archived-pharmacy-passages.mjs';
import {contextualHref, contextualPassages, contextualSegments} from '../../src/lib/clinical-relations/contextual-links.mjs';
import {glossaryMatches} from '../../src/app/institute/medical-terminology/glossary/search.mjs';
import {dictionaryLink} from '../../src/components/clinical-library/clinicalTerms.mjs';
import {terminologyVisit} from '../../src/lib/terminologyVisit.mjs';
import {ownerAuditReferences} from '../../src/lib/clinical-relations/owner-audit-references.mjs';

register('../learning-catalog-loader.mjs',import.meta.url);
const {pharmacyModules}=await import('../../src/data/pharmacyModules.js');
const signs=findClinicalExamples('',{});
const registry={conditions,signs,terms,drugs:coreDrugs};
const resolve=(kind,id)=>contextualHref(kind,id,registry);
const guides={albuterol,saliva,insulin,lipoproteins,milliequivalents:meq,'pharmacy-practice':pharmacyPractice};
const initialMonographs=Object.fromEntries([
  furosemide, glipizide, insulinLispro, glimepiride, insulinGlargine, propranolol,
  albuterolMonograph, amlodipine, gabapentin, calcitriol, dapagliflozin, empagliflozin,
  celecoxib, diltiazem, nifedipine, alendronate, calcium, dexlansoprazole,
  esomeprazole, estradiol, lansoprazole, magnesium_salts, omeprazole, pantoprazole
].map(row=>[row.slug,row]));
const drugSlugs=new Set(Object.keys(contextualPassages)
  .filter(key=>key.startsWith('drug:')).map(key=>key.split(':')[1]));
const monographs={...initialMonographs};
for (const slug of drugSlugs) {
  if(monographs[slug]) continue;
  const file=await import('../../src/data/drugMonographs/'+slug+'.js');
  monographs[slug]=Object.values(file).find(row=>row?.slug===slug);
}

const archivedModules=Object.fromEntries(pharmacyModules.map(row=>[row.slug,row]));

function prose(key){
  const [type,slug,id,heading]=key.split(':');
  if(type==='research'){
    const sections=slug==='introducing-nas-cortex' ? cortexPaperSections : illinoisPartDResearchNote.sections;
    const section=sections.find(row=>row.id===id);
    return (section.blocks??section.paragraphs).flatMap(text=>text.split('●').map(part=>part.trim()).filter(Boolean));
  }
  if(type==='learn'){
    const lesson=guides[slug][id];
    return [...lesson.before,...lesson.after].find(row=>row[0]===heading)[1];
  }
  if(type==='archived-pharmacy') return [archivedModules[slug].submodules.find(row=>row.slug===id)
    .lesson.find(row=>row.heading===heading).body];
  if(type==='studio') return [modelInformation.find(([modelId])=>modelId===slug)[1][id]];
  if(type==='drug') return monographs[slug].sections.find(row=>row.id===id).blocks
    .flatMap(row=>[...(row.paragraphs??[]),...(row.items??[])]);
  if(type==='condition') return [conditions.find(row=>row.slug===slug).sections.find(row=>row.heading===id).body];
  return [signs.find(row=>row.id===slug)[id]];
}

test('each reviewed occurrence exists in real prose and has one exact published destination',()=>{
  const destinations=new Set();
  const passages={...contextualPassages,...archivedPharmacyPassages};
  assert.equal(Object.values(passages).flat().length,391);
  for(const key of Object.keys(passages)){
    const used=new Set();
    const parts=prose(key).flatMap(text=>{
      const result=contextualSegments(text,key,resolve,used,passages);
      assert.equal(result.map(item=>item.text).join(''),text);
      return result;
    });
    const links=parts.filter(item=>item.href);
    assert.equal(links.length,passages[key].length,key);
    for(const link of links){
      destinations.add(link.href);
      assert.ok(link.text.trim());
      if(link.href.includes('/glossary?')){
        const name=new URL(link.href,'https://nasresearch.bio').searchParams.get('q');
        const exact=glossaryMatches(terms.filter(row=>row.section==='Medical Terminology'),name);
        assert.equal(exact.length,1,key);
      }
    }
  }
  assert.equal(Object.keys(contextualPassages).length,217);
  assert.equal(Object.keys(archivedPharmacyPassages).length,143);
  assert.equal(destinations.size,49);
});

test('first eligible body mentions stay scoped even when names or senses overlap',()=>{
  for(const [passage,label,kind,id] of [
    ['drug:hydralazine:indications','HFrEF','condition','heart-failure'],
    ['drug:ibuprofen:safety','urticaria','sign','urticaria'],
    ['drug:levalbuterol:pharmacology','receptor','term','receptor'],
    ['learn:saliva:glands-and-signals:Why the mouth can water before tasting','nerves','term','nerve'],
    ['studio:human-wrist-cutaway:observed','median nerve','term','median-nerve'],
    ['archived-pharmacy:bipolar-disorder:lithium-toxicity:Differentiate common effects from toxicity','tremor','sign','tremor'],
  ]) {
    const map=passage.startsWith('archived-pharmacy:') ? archivedPharmacyPassages : contextualPassages;
    const text=prose(passage).join(' ');
    const links=contextualSegments(text,passage,resolve,new Set(),map).filter(p=>p.href===resolve(kind,id));
    assert.deepEqual(links,[{text:label,href:resolve(kind,id)}]);
    assert.deepEqual(contextualSegments(text,passage,()=>null,new Set(),map),[{text}]);
  }
  for(const key of ['studio:eyeball:watchFor','drug:gabapentin:safety']){
    const text=prose(key).join(' ');
    assert.match(text,key.startsWith('studio:') ? /optic nerve/i : /nystagmus/i);
    const links=contextualSegments(text,key,resolve).filter(p=>p.href);
    assert.ok(!links.some(p=>[resolve('term','nerve'),resolve('sign','horizontal-jerk-nystagmus')].includes(p.href)));
  }
});

test('the Cortex paper links only the first stimulus and synapses mentions to their public definitions',()=>{
  const used=new Set();
  for(const [label,sectionId,id] of [
    ['stimulus','expert-formation','stimulus'],
    ['synapses','training-evolution','synapse']
  ]) {
    const first=cortexPaperSections.find(section=>section.blocks.some(block=>block.includes(label)));
    assert.equal(first.id,sectionId);
    const links=cortexPaperSections.flatMap(section=>prose('research:introducing-nas-cortex:'+section.id)
      .flatMap(text=>contextualSegments(text,'research:introducing-nas-cortex:'+section.id,resolve,used))
      .filter(part=>part.href===resolve('term',id)));
    assert.deepEqual(links,[{text:label,href:'/institute/medical-terminology/glossary?q='+id}]);
    used.clear();
  }
});

test('research gap proposals have real source sections, stay private and deduplicate',()=>{
  const cases=[
    ['gyrus','Gyrus','introducing-nas-cortex',cortexPaperSections,'cognition-design','gyrus'],
    ['matthews-correlation-coefficient','Matthews correlation coefficient',bbbRelease.slug,bbbRelease.sections,'statistics','Matthews correlation coefficient']
  ];
  const rows=ownerAuditReferences([],[]);
  for(const [id,name,slug,sections,sectionId,label] of cases) {
    const key='term:'+id;
    const section=sections.find(section=>section.id===sectionId);
    assert.ok((section.blocks??section.paragraphs).some(text=>text.includes(label)));
    const matches=rows.filter(row=>row.key===key);
    assert.equal(matches.length,1);
    assert.equal(matches[0].uses[0].href,'/research/'+slug+'#'+sectionId);
    assert.equal(new URL(matches[0].uses[1].href).protocol,'https:');
    assert.equal(resolve('term',id),null);
    assert.ok(!ownerAuditReferences([{id:'known',term:'Known',aliases:[name]}],[]).some(row=>row.key===key));
    assert.ok(!ownerAuditReferences([],[{kind:'term',key,name}]).some(row=>row.key===key));
  }
  assert.equal(rows.filter(row=>row.key==='term:blood-brain-barrier').length,1);
  assert.ok(!ownerAuditReferences(null,[]).some(row=>cases.some(([id])=>row.key==='term:'+id)));
});

test('first mention only, meaningful word boundaries, and missing or retired destinations remain plain',()=>{
  const key='condition:hypocalcemia:Why the units matter';
  const used=new Set();
  const text='A calcium ionic solution. Calcium ion and calcium ion.';
  const first=contextualSegments(text,key,resolve,used).filter(part=>part.href);
  assert.equal(first.length,1);
  assert.equal(first[0].text,'Calcium ion');
  assert.deepEqual(contextualSegments('calcium ion',key,resolve,used),[{text:'calcium ion'}]);
  assert.deepEqual(contextualSegments('calcium ion',key,()=>null),[{text:'calcium ion'}]);
  assert.equal(contextualHref('condition','hypoglycemia',{...registry,conditions:[{slug:'hypoglycemia',status:'draft'}]}),null);
  assert.equal(resolve('term','cholestasis'),null);
  assert.deepEqual(contextualSegments('Neonatal hypoglycemia','drug:betamethasone:populations',resolve),[{text:'Neonatal hypoglycemia'}]);
  assert.deepEqual(contextualSegments('Migraine prevention and essential tremor','drug:propranolol:indications',resolve),[{text:'Migraine prevention and essential tremor'}]);
  assert.deepEqual(contextualSegments('Coronary disease without heart failure','drug:amlodipine:indications',resolve),[{text:'Coronary disease without heart failure'}]);
  assert.deepEqual(contextualSegments('Trousseau syndrome is separate.','sign:trousseau-sign-of-latent-tetany:context',resolve),[{text:'Trousseau syndrome is separate.'}]);
});

test('owner projection merges shared mentions and suppresses existing dictionary entries',()=>{
  const terms=[{id:'cholestasis',term:'Cholestasis'},{id:'antibody',term:'Antibody'},{id:'clinical-trial',term:'Clinical trial'}];
  const tasks=ownerAuditReferences(terms,[]);
  const formulary=tasks.filter(row=>row.key==='term:formulary');
  assert.equal(formulary.length,1);
  assert.deepEqual(formulary[0].uses.map(ref=>ref.href),[
    '/institute/pharmacy-practice#access','/research/illinois-part-d-diabetes-formularies#the-question'
  ]);
  assert.ok(!tasks.some(row=>row.key==='term:cholestasis'));
  for(const [id,expected] of [
    ['claim-denial',['/research/ai-hospital-billing-evidence#automation-and-accountability','/research/introducing-nas-denials#where-work-breaks']],
    ['spearman-correlation',['/research/pam50-technical-repeatability#frozen-method','/research/alphagenome-atlas-rnu4-2#previous-work']],
    ['prior-authorization',['/institute/pharmacy-practice#access','/research/illinois-part-d-diabetes-formularies#across-illinois','/research/introducing-nas-denials#what-we-are-building']]
  ]) {
    const rows=tasks.filter(row=>row.key==='term:'+id);
    assert.equal(rows.length,1);
    assert.deepEqual(rows[0].uses.map(ref=>ref.href),expected);
  }
  assert.deepEqual(tasks.find(row=>row.key==='term:albumin').uses.map(ref=>ref.href),[
    '/institute/conditions-library/hypocalcemia',
    '/institute/pharmacy/modules/calcium-phosphorus-homeostasis#calcium-measurement',
  ]);
  assert.ok(tasks.find(row=>row.key==='term:ionized-calcium').uses.some(ref=>
    ref.href==='/institute/pharmacy/modules/calcium-phosphorus-homeostasis#mineral-regulation'));
  assert.ok(tasks.find(row=>row.key==='term:orthopnea'));
  assert.deepEqual(tasks.find(row=>row.key==='term:preload').uses.map(ref=>ref.href),[
    '/institute/pharmacy/modules/heart-failure-pathophysiology#pump-mechanics-and-remodeling',
    '/institute/pharmacy/modules/acute-decompensated-heart-failure#vasodilators-and-hemodynamic-support',
  ]);
  const archivedShock=tasks.find(row=>row.key==='term:cardiogenic-shock');
  assert.equal(archivedShock.uses[0].href,'/institute/pharmacy/modules/acute-decompensated-heart-failure#shock-and-advanced-support');
  assert.deepEqual(tasks.find(row=>row.key==='term:hypokalemia').uses.map(ref=>ref.href),[
    '/institute/drug-library/insulin-lispro#safety',
    '/institute/pharmacy/modules/acute-decompensated-heart-failure#congestion-kidney-electrolytes',
  ]);
  assert.equal(tasks.find(row=>row.key==='term:biobank').uses[0].href,
    '/research/chicago-our-chosen-home#pharmacy-and-drug-discovery');
  assert.equal(tasks.find(row=>row.key==='term:remittance-advice').uses[0].href,
    '/research/introducing-nas-denials#workflow');
  assert.equal(tasks.find(row=>row.key==='term:wilson-interval').uses[0].href,
    '/research/pam50-technical-repeatability#cross-platform-sensitivity');
  assert.equal(tasks.find(row=>row.key==='term:single-nucleotide-variant').uses[0].href,
    '/research/alphagenome-atlas-rnu4-2#data-and-methods');
  const known=[...terms,{id:'snv',term:'SNV',aliases:['Single-nucleotide variant']}];
  assert.ok(!ownerAuditReferences(known,[]).some(row=>row.key==='term:single-nucleotide-variant'));
  assert.equal(tasks.find(row=>row.key==='term:taste-bud').uses[0].href,
    '/research/introducing-nas-3d-studio#look-closer');
  assert.equal(tasks.find(row=>row.key==='term:health-disparities').uses[0].href,
    '/research/why-hyde-park#the-south-side');
  assert.equal(tasks.find(row=>row.key==='term:biconcave').uses[0].href,
    '/research/introducing-anatomy-studio#explore-the-studio-today');
  const alveolus=tasks.filter(row=>row.key==='term:alveolus');
  assert.equal(alveolus.length,1);
  assert.deepEqual(alveolus[0].uses.filter(ref=>ref.href.startsWith('/institute/')).map(ref=>ref.href),[
    '/institute/albuterol#airway-narrowing','/institute/respiratory#exchange'
  ]);
  const vertigo=tasks.filter(row=>row.key==='term:vertigo');
  assert.equal(vertigo.length,1);
  assert.equal(vertigo[0].uses.filter(ref=>ref.href.startsWith('/institute/conditions-library/')).length,2);
  assert.ok(!ownerAuditReferences([...terms,{id:'example',term:'Example',aliases:['thyroid-stimulating hormone']}],[]).some(row=>row.key==='term:thyroid-stimulating-hormone'));
  assert.ok(!ownerAuditReferences(null,[]).some(row=>row.kind==='term'));
});

test('milliequivalent has an exact owner destination while albumin stays explanatory',()=>{
  const pathname='/institute/conditions-library/hypocalcemia';
  const owner={pathname,footerPath:pathname,status:'ready',authenticated:true,
    footerPreviewLinks:[{href:'/institute/medical-terminology'}]};
  const href=dictionaryLink(owner,'milliequivalent');
  assert.equal(href,'/institute/medical-terminology?term=milliequivalent');
  const term=new URL(href,'https://nasresearch.bio').searchParams.get('term');
  assert.equal(terminologyVisit([{id:'milliequivalent',term:'Milliequivalent'}],{term}).selected,'milliequivalent');
  assert.equal(dictionaryLink(null,'milliequivalent'),null);
  assert.equal(dictionaryLink({...owner,footerPreviewLinks:[]},'milliequivalent'),null);
  assert.equal(dictionaryLink(owner,'albumin'),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {contextualHref,contextualSegments} from '../../src/lib/clinical-relations/contextual-links.mjs';
import {feedbackLinks,studyLinks} from '../../src/lib/clinical-relations/study-links.mjs';
import {conditions} from '../../src/app/institute/conditions-library/catalog.mjs';
import {findClinicalExamples} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import terms from '../../src/app/learn/withdrawal-reflex/entries.json' with {type:'json'};
import {questions} from '../../src/app/learn/saliva/course.mjs';
import {emptyProgress,readProgress,recordAnswer,restartQuiz} from '../../src/app/learn/saliva/progress.mjs';
import {practiceVersion,snapshotPractice,restorePractice} from '../../src/lib/member/practice.mjs';

register('../learning-catalog-loader.mjs',import.meta.url);
const {pharmacyModules,getPharmacyModule}=await import('../../src/data/pharmacyModules.js');
const {getPharmacyStudyContent}=await import('../../src/data/pharmacyStudyContent.js');
const read=path=>readFileSync(new URL('../../src/'+path,import.meta.url),'utf8');
const registry={terms,conditions,signs:findClinicalExamples('',{}),drugs:[]};
const resolve=(kind,id)=>contextualHref(kind,id,registry);
function verify(text,key,map) {
  const [[label,kind,id]]=map[key];
  const href=resolve(kind,id);
  assert.ok(href?.startsWith('/institute/'));
  const used=new Set();
  const parts=contextualSegments(text,key,resolve,used,map);
  assert.equal(parts.map(p=>p.text).join(''),text);
  assert.deepEqual(parts.filter(p=>p.href),[{text:label,href}]);
  assert.deepEqual(contextualSegments(text,key,resolve,used,map),[{text}]);
  const hidden=Object.fromEntries(Object.entries(registry).map(([k,v])=>[k,v.map(row=>({...row,private:true}))]));
  assert.deepEqual(contextualSegments(text,key,(type,slug)=>contextualHref(type,slug,hidden),new Set(),map),[{text}]);
  return href;
}

test('only the reviewed activity, diagram and three study notes gain links',()=>{
  assert.equal(Object.keys(studyLinks).length,5);
  const activity=read('app/learn/albuterol/Activities.jsx');
  assert.match(activity,/contextualParts\("membrane", "albuterol:signaling"/);
  verify('membrane','albuterol:signaling',studyLinks);
  const visual=read('components/learn/PerioperativeAntimicrobialProphylaxisVisual.jsx');
  const detail=visual.match(/"Phenotype", "([^"]*urticaria[^"]*)"/)[1];
  verify(detail,'perioperative-allergy-assessment:Phenotype',studyLinks);
  for(const key of Object.keys(studyLinks).slice(2)){
    const [module,slug,n]=key.split(':');
    assert.ok(getPharmacyModule(module).submodules.some(s=>s.slug===slug));
    const notes=getPharmacyStudyContent(slug).mustKnow;
    const [[word]]=studyLinks[key];
    assert.equal(notes.findIndex(t=>t.toLowerCase().includes(word)),Number(n)-1);
    verify(notes[Number(n)-1],key,studyLinks);
  }
});

test('19 explanation variants stay scoped to confirmed submissions and survive saved practice and retry',()=>{
  const counts={};
  const saliva='/institute/saliva';
  const banks=[[saliva,Object.values(questions).flat()],...pharmacyModules.map(m=>[m.slug,m.questionBank])];
  for(const [scope,bank] of banks){
    for(const q of bank){
      const links=feedbackLinks(scope,q.id,true);
      if(!links)continue;
      const original=JSON.stringify(q);
      const version=practiceVersion([q]);
      counts[scope]=(counts[scope]??0)+1;
      const label=links.explanation[0][0];
      for(const state of [undefined,false,null,1,'true'])assert.equal(feedbackLinks(scope,q.id,state),null);
      assert.equal(feedbackLinks('other',q.id,true),null);
      assert.doesNotMatch([q.context,q.question,q.prompt,...q.choices].join(' '),new RegExp('\\b'+label+'\\b','i'));
      verify(q.explanation||q.rationale,'explanation',links);
      for(const submitted of [true,false]){
        const selected=(q.answer+1)%q.choices.length;
        if(scope===saliva){
          const state=emptyProgress();
          state.sets['acinus-and-duct']=bank.filter(x=>/^saliva-acinar-(?:[1-9]|10)$/.test(x.id)).map(x=>x.id);
          state.practices[q.id]=recordAnswer(q,selected,submitted);
          const restored=readProgress(JSON.stringify(state));
          assert.deepEqual(restored.sets,state.sets);
          assert.equal(restored.practices[q.id].submitted,submitted);
          assert.equal(restored.practices[q.id].answers[q.id],selected);
          const retry=restartQuiz(restored,'acinus-and-duct');
          assert.equal(retry.practices[q.id],undefined);
        }else{
          const state=snapshotPractice([q],[q],{[q.id]:selected},submitted,2,'');
          const restored=restorePractice([q],JSON.parse(JSON.stringify(state)));
          assert.equal(restored.submitted,submitted);
          assert.equal(restored.answers[q.id],selected);
          assert.deepEqual(restored.attempt[0].choices,q.choices);
          assert.equal(restored.attempt[0].answer,q.answer);
          assert.equal(restorePractice([q],{...state,answers:{}}).submitted,false);
        }
      }
      assert.equal(JSON.stringify(q),original);
      assert.equal(practiceVersion([q]),version);
    }
  }
  assert.deepEqual(counts,{
    '/institute/saliva':10,
    'cholinergic-agonists-cholinesterase-inhibitors':1,
    'antihypertensive-medicinal-chemistry':4,
    'antiarrhythmic-pharmacology-medicinal-chemistry':4,
  });
});

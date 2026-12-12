import assert from 'node:assert/strict';
import {validateMutation} from '../src/lib/member/validation.mjs';
import {PHARMACY_PRACTICE,resumablePharmacyPractice,snapshotPractice,restorePractice} from '../src/lib/member/practice.mjs';
import {canResumeLesson,memberInitials} from '../src/lib/member/presentation.mjs';
assert.equal(memberInitials({user_metadata:{given_name:'Alex',family_name:'Rivera'}}), 'AR');
assert.equal(memberInitials({user_metadata:{first_name:'Élodie',last_name:'van der Meer'}}), 'Év');
assert.equal(memberInitials({user_metadata:{full_name:'Alex Morgan Rivera'}}), 'AR');
assert.equal(memberInitials({user_metadata:{given_name:'Alex'}}), 'A');
assert.equal(memberInitials({user_metadata:{last_name:'Rivera'}}), 'R');
assert.equal(memberInitials({user_metadata:{full_name:'Single'}}), 'S');
assert.equal(memberInitials({email:'synthetic@example.test',user_metadata:{full_name:'synthetic@example.test'}}), '');
assert.equal(memberInitials(null), '');

const item={path:'/learn/pharmacy/modules/example',type:'module',sections:['one','two']};
assert.deepEqual(validateMutation({path:item.path,action:'save',data:{saved:true}},item),{saved:true});
assert.throws(()=>validateMutation({path:'/other',action:'save',data:{saved:true}},item));
assert.throws(()=>validateMutation({path:item.path,action:'progress',data:{section:'invented'}},item));
assert.throws(()=>validateMutation({path:item.path,action:'note',data:{section:'',text:'x'.repeat(5001)}},item));
assert.throws(()=>validateMutation({path:item.path,action:'practice',data:{id:'quiz',state:{long:'x'.repeat(60001)}}},item));
const qs=[{id:'a',question:'Q',choices:['A','B','C'],answer:1,explanation:'Why'}];
const shuffled=[{...qs[0],choices:['B','C','A'],answer:0}];
const snapshot=snapshotPractice(qs,shuffled,{a:0},false,1,'a');
const resumed=restorePractice(qs,JSON.parse(JSON.stringify(snapshot)));
assert.deepEqual(resumed.attempt,shuffled);assert.equal(resumed.answers.a,0);assert.equal(resumed.submitted,false);
assert.equal(restorePractice([{...qs[0],answer:2}],snapshot),null,'Changed content invalidates saved practice');
assert.equal(restorePractice(qs,{...snapshot,order:[{id:'a',choices:['B','B','A']}]}),null);
assert.equal(restorePractice(qs,{...snapshot,answers:{a:99}}),null);
assert.equal(restorePractice(qs,{...snapshot,answers:{},submitted:true}).submitted,false);
console.log('Member validation and randomized practice resume tests passed.');

const bank = Array.from({length:PHARMACY_PRACTICE.questionCount},(_,index)=>({
 id:'sample-'+index, question:'Sample '+index, choices:['A','B'], answer:0,
}));
const practiceState = snapshotPractice(bank,bank,{'sample-0':1},false,1,'sample-0');
const practiceRow = {path:PHARMACY_PRACTICE.path,item:{type:'practice'},practices:{[PHARMACY_PRACTICE.assessmentId]:practiceState}};
assert.deepEqual(resumablePharmacyPractice(practiceRow,bank),{href:PHARMACY_PRACTICE.path,answered:1,total:10});
assert.equal(resumablePharmacyPractice(practiceRow,null),null);
assert.equal(resumablePharmacyPractice({...practiceRow,path:item.path},bank),null);
assert.equal(resumablePharmacyPractice({...practiceRow,practices:{unrelated:practiceState}},bank),null);
for(const state of [
 {...practiceState,version:'retired'},
 {...practiceState,order:[],answers:{}},
 {...practiceState,answers:{}},
 {...practiceState,order:practiceState.order.slice(0,1)},
 {...practiceState,submitted:true},
 {...practiceState,answers:{'sample-0':99}},
]){
 assert.equal(resumablePharmacyPractice({...practiceRow,practices:{[PHARMACY_PRACTICE.assessmentId]:state}},bank),null);
}
const lessonRow = {path:item.path,item,progress:{lastSection:'one'}};
assert.equal(canResumeLesson(lessonRow),true);
assert.equal(canResumeLesson({...lessonRow,progress:{lastSection:'deleted'} }),false);
assert.equal(canResumeLesson({...lessonRow,progress:{lastSection:'one',completed:true} }),false);
assert.equal(canResumeLesson(practiceRow),false);

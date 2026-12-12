import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createSearchIndex} from '../src/lib/site-search/engine.mjs';
import {publicSearchIndex} from '../src/lib/site-search/catalog.mjs';
import {discoverLearning, learnerTopicIndex} from '../src/lib/member/learning-discovery.mjs';
import {resumePath, workspaceLists} from '../src/lib/member/presentation.mjs';

const triazole = '/learn/pharmacy/modules/triazole-antifungal-pharmacology';
const topics = learnerTopicIndex(publicSearchIndex);

test('Workspace discovery uses only published Learn records', () => {
  const publicPaths = new Set(publicSearchIndex.map(record => record.href));
  assert.ok(topics.every(record => publicPaths.has(record.href) && /^\/learn(?:$|[\/#])/.test(record.href)));
  assert.deepEqual(learnerTopicIndex([
    {href:'/learn/lesson', draft:true}, {href:'/learn/draft/lesson'}, {href:'/research/topic'},
    {href:'/account/learning/inside-your-intestines'}, {href:'/learning'}, {href:'//elsewhere.test/learn'},
  ]), []);
  assert.ok(!publicPaths.has(triazole));
  assert.equal(discoverLearning(topics, 'where your next breath goes', '')[0]?.href, '/learn/respiratory');
});

test('The existing catalog supplies two published suggestions and subject filtering', () => {
  assert.deepEqual(discoverLearning(topics, '', '').map(record => record.href), ['/learn/anatomy','/learn/library']);
  assert.deepEqual(discoverLearning(topics, '', '', '/learn/library').map(record => record.href), ['/learn/anatomy']);
  assert.equal(discoverLearning(topics, 'respiratory', 'Anatomy & physiology')[0]?.href, '/learn/respiratory');
  assert.ok(!discoverLearning(topics, 'respiratory', 'Pharmacy').some(record => record.href === '/learn/respiratory'));
  assert.deepEqual(discoverLearning(topics, 'triazole', 'Anatomy & physiology'), []);
  assert.deepEqual(discoverLearning(topics, 'pineapple triazole', ''), []);
  assert.deepEqual(discoverLearning(topics, '?!', ''), []);
});

test('Workspace search sorts by relevance before alphabetical title', () => {
  const index = learnerTopicIndex(createSearchIndex([
    {href:'/learn/zulu', title:'Zulu airflow'},
    {href:'/learn/exact', title:'Airflow'},
    {href:'/learn/tagged', title:'A beginner’s guide', keywords:['airflow']},
    {href:'/learn/bravo', title:'Bravo airflow'},
  ]));
  assert.deepEqual(discoverLearning(index, 'airflow', '').map(record => record.href), [
    '/learn/exact', '/learn/bravo', '/learn/zulu', '/learn/tagged',
  ]);
});

test('Member data retains saved items, notes and lesson progress', () => {
  const row = {path:triazole,item:{type:'module'},saved:true,notes:{overview:'Synthetic'},progress:{lastSection:'mechanism'}};
  const original = structuredClone(row);
  const history = workspaceLists([row]);
  assert.equal(resumePath(history.continued[0]), triazole+'#mechanism');
  assert.equal(history.saved[0], row);
  assert.equal(history.notes[0].text, 'Synthetic');
  assert.deepEqual(row, original);
  assert.equal(workspaceLists([{...row, progress:{completed:true}}]).continued.length, 0);
});

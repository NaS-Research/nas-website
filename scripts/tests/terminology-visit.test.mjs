import test from 'node:test';
import assert from 'node:assert/strict';
import {terminologyVisit} from '../../src/lib/terminologyVisit.mjs';

const terms = Array.from({length: 414}, (_, i) => ({
  id: 'sample-' + i, term: 'Sample ' + i, spoken: i !== 413,
}));
const noDraw = () => assert.fail('explicit or empty input must not draw');

test('each available term occupies exactly one slot including unvoiced entries', () => {
  const ids = terms.map((_, index) => {
    let calls = 0;
    const visit = terminologyVisit(terms, {}, max => {
      calls++;
      assert.equal(max, terms.length);
      return index;
    });
    assert.equal(calls, 1);
    assert.equal(visit.key, 'visit');
    return visit.selected;
  });
  assert.deepEqual(ids, terms.map(term => term.id));
  assert.equal(terminologyVisit([], {}, noDraw).selected, null);
});

test('direct IDs, names and explicit searches win over random selection', () => {
  for (const term of ['sample-413',' Sample 413 ']) {
    assert.deepEqual(terminologyVisit(terms, {term,q:'different'}, noDraw),
      {selected:'sample-413',query:'',key:'term:sample-413'});
  }
  for (const name of ['q','query','search']) {
    assert.deepEqual(terminologyVisit(terms,{term:'missing',[name]:' sample '},noDraw),
      {selected:null,query:'sample',key:'search:sample'});
  }
  assert.equal(terminologyVisit(terms, {term:'unknown',q:' '}, () => 207).selected, 'sample-207');
});

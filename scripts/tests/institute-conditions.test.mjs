import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {conditions, conditionHref, libraryPath} from '../../src/app/institute/conditions-library/catalog.mjs';
import {conditionCover} from '../../src/app/institute/conditions-library/artwork.mjs';
import {conditionPreviews} from '../../src/lib/member/condition-previews.mjs';

const fixtures = Array.from({length: 12}, (_, i) => ({slug:'item-'+i, name:'Item '+i, status:'published'}));
const routes = {
  hrefFor: slug => slug === 'missing-page' ? null : libraryPath+'/'+slug,
  coverFor: slug => slug === 'missing-art' ? null : '/conditions-library/'+slug+'.webp',
};
const slugs = items => items.map(item => item.slug);

test('the real homepage resolves public pages, existing cover files and public fields only', () => {
  const before = slugs(conditions);
  const cards = conditionPreviews();
  assert.equal(cards.length, Math.min(7, conditions.filter(item=>conditionCover(item.slug)).length));
  assert.equal(new Set(slugs(cards)).size, cards.length);
  for (const card of cards) {
    assert.equal(card.href, conditionHref(card.slug));
    assert.equal(card.cover, conditionCover(card.slug));
    assert.equal(readFileSync(new URL('../../public'+card.cover, import.meta.url)).toString('ascii',8,12),'WEBP');
    assert.deepEqual(Object.keys(card).sort(), ['category','cover','href','name','slug','summary']);
  }
  assert.deepEqual(slugs(conditions), before);
});

test('the sample shrinks for a small pool, skipping unavailable, duplicate and private records', () => {
  const invalid = [{status:'draft'}, {draft:true}, {placeholder:true}, {scheduled:true},
    {access:'private'}, {published:false}, {approved:false}, {hidden:true}, {broken:true}];
  const pool = [
    ...invalid.map((flags,i)=>({...fixtures[i], ...flags})),
    ...['missing-page','missing-art','../invalid'].map(slug=>({...fixtures[0], slug})),
    ...fixtures.slice(-3), fixtures.at(-1),
  ];
  assert.deepEqual(conditionPreviews([],routes), []);
  assert.deepEqual(slugs(conditionPreviews(pool,routes)).sort(), slugs(fixtures.slice(-3)).sort());
  assert.deepEqual(slugs(conditionPreviews(fixtures.slice(0,1),routes)), ['item-0']);
});

test('seven entries all appear in draw order and the original list stays unchanged', () => {
  const seven = fixtures.slice(0,7);
  const original = slugs(seven);
  const first = slugs(conditionPreviews(seven, {...routes, random:()=>0}));
  const second = slugs(conditionPreviews(seven, {...routes, random:()=>0.999}));
  assert.notDeepEqual(first,second);
  assert.deepEqual(first.sort(), [...original].sort());
  assert.deepEqual(second.sort(), [...original].sort());
  assert.deepEqual(slugs(seven), original);
});

test('all 8! equally probable shuffle outcomes produce distinct ordered samples of seven', () => {
  const pool = fixtures.slice(0,8);
  const orders = new Set();
  for (let code = 0; code < 40320; code++) {
    let value = code, remaining = pool.length;
    const random = () => {
      const index = value % remaining;
      value = Math.floor(value / remaining);
      return (index + 0.5) / remaining--;
    };
    const order = slugs(conditionPreviews(pool, {...routes,random}));
    assert.equal(order.length,7);
    assert.equal(new Set(order).size,7);
    orders.add(order.join(','));
  }
  assert.equal(orders.size,40320);
});

test('new entries anywhere in a larger catalog can enter the sample', () => {
  const seen = new Set();
  for (let i = 0; i < fixtures.length; i++) {
    const order = slugs(conditionPreviews(fixtures, {...routes,random:()=>i/fixtures.length}));
    assert.equal(order.length,7);
    assert.equal(new Set(order).size,7);
    for (const slug of order) seen.add(slug);
  }
  assert.deepEqual(seen, new Set(slugs(fixtures)));
});

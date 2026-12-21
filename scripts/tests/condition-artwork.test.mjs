import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {conditions, getCondition, conditionHref} from '../../src/app/institute/conditions-library/catalog.mjs';
import {heartStudy, moreConditions} from '../../src/app/institute/conditions-library/artwork.mjs';

test('discovery only links to distinct conditions with real entries and excludes the current page', () => {
  const original = conditions.map(c => c.slug);
  const seen = new Set();
  for (const current of conditions) {
    const cards = moreConditions(current.slug);
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map(c => c.category)).size, cards.length);
    for (const {slug, name, cover} of cards) {
      assert.notEqual(slug, current.slug);
      assert.equal(getCondition(slug).name, name);
      assert.ok(conditionHref(slug));
      assert.ok(cover);
      seen.add(slug);
    }
  }
  assert.deepEqual(conditions.map(c => c.slug), original);
  for (const slug of original) assert.ok(seen.has(slug));
});

test('the heart image and original covers resolve to separate local WebP files', () => {
  const paths = new Set([heartStudy, ...conditions.flatMap(c => moreConditions(c.slug).map(a=>a.cover))]);
  assert.equal(paths.size,conditions.length+1);
  for (const url of paths) {
    const data = readFileSync(new URL('../../public' + url,import.meta.url));
    assert.equal(data.toString('ascii',8,12),'WEBP');
    assert.ok(data.length > 0);
  }
});

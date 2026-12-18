import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clinicalFilters, directoryHref, findClinicalExamples,
} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';

const results = (query, sort, filters = {}) =>
  findClinicalExamples(query, clinicalFilters(filters), sort).map(item => item.title);

test('catalog order applies to a copy of the filtered results', () => {
  const newest = results('', 'newest');
  assert.deepEqual(results('', 'oldest'), [...newest].reverse());
  assert.deepEqual(results('', 'title'), [...newest].sort((a,b) => a.localeCompare(b, 'en')));
  assert.deepEqual(results('', 'title-desc'), [...results('', 'title')].reverse());
  assert.deepEqual(results('', 'unsupported'), newest);
  assert.deepEqual(results(''), newest);
});

test('clinical signs search combines summaries, aliases and filters', () => {
  assert.deepEqual(results(' WHEALS   skin ', 'title-desc'), ['Hives']);
  assert.deepEqual(results('fixation right', 'newest', {area: 'Eyes'}), ['Nystagmus']);
  assert.deepEqual(results('fixation right', 'newest', {area: 'Skin'}), []);
  assert.deepEqual(results('urticaria', 'oldest', {area: 'unsupported'}), ['Hives']);
  assert.equal(directoryHref(clinicalFilters({area: 'Skin'}), 'urticaria'),
    '/institute/clinical-signs?area=Skin&case=urticaria');
});

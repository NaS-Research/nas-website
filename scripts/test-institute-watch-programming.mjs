import assert from 'node:assert/strict';
import test from 'node:test';
import {formatWatchDuration, instituteWatchProgramming} from '../src/lib/instituteWatchProgramming.mjs';

const videos = ['c', 'a', 'e', 'd', 'b'].map(id => ({id}));
const featureAt = time => instituteWatchProgramming(videos, new Date(time)).feature.id;

test('the featured film is stable all Chicago day and advances at local midnight', () => {
  assert.equal(featureAt('2026-12-12T06:00:00Z'), featureAt('2026-12-13T05:59:59Z'));
  assert.notEqual(featureAt('2026-12-13T05:59:59Z'), featureAt('2026-12-13T06:00:00Z'));
  assert.equal(featureAt('2026-12-12T06:00:00Z'), featureAt('2026-12-17T06:00:00Z'));
});

test('spring daylight saving time does not skip a featured film', () => {
  const dates = ['2026-03-08T06:00:00Z', '2026-03-09T05:00:00Z', '2026-03-10T05:00:00Z'];
  assert.equal(new Set(dates.map(featureAt)).size, dates.length);
});

test('the shuffled row contains every other film exactly once', () => {
  const now = new Date('2026-12-12T14:00:00Z');
  const first = instituteWatchProgramming(videos, now, () => 0);
  const second = instituteWatchProgramming(videos, now, () => .99);
  assert.equal(first.feature, second.feature);
  assert.notDeepEqual(first.films, second.films);
  assert.deepEqual(new Set(first.films), new Set(videos.filter(video => video !== first.feature)));
  assert.deepEqual(videos.map(video => video.id), ['c', 'a', 'e', 'd', 'b']);
  assert.deepEqual(instituteWatchProgramming([], now), {feature:null, films:[]});
});

test('video card runtimes round to the nearest whole minute', () => {
  assert.equal(formatWatchDuration('2:04'), '2 min');
  assert.equal(formatWatchDuration('4:48'), '5 min');
  assert.equal(formatWatchDuration('2:30'), '3 min');
  assert.equal(formatWatchDuration('1:03:30'), '64 min');
  assert.equal(formatWatchDuration('0:20'), '<1 min');
  assert.equal(formatWatchDuration(undefined), '');
});

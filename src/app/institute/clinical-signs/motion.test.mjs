import assert from 'node:assert/strict';
import test from 'node:test';
import { positionAt, SLOW_END, viewerOffset } from './motion.mjs';

test('right-beating alternates a longer leftward drift and a shorter rightward correction', () => {
  assert.ok(SLOW_END > 0.5);
  assert.ok(positionAt('jerk', 0.2) > positionAt('jerk', 0.5));
  assert.ok(positionAt('jerk', 0.8) < positionAt('jerk', 0.98));
  assert.equal(positionAt('jerk', 0), positionAt('jerk', 1));
  assert.ok(viewerOffset(1) < viewerOffset(-1), 'patient right is viewer left');
});

test('pendular motion has symmetrical half-cycles', () => {
  for (let i = 0; i < 20; i++) {
    const phase = i / 40;
    assert.ok(Math.abs(positionAt('pendular', phase) + positionAt('pendular', phase + .5)) < 1e-12);
  }
});

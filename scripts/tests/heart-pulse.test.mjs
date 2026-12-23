import test from "node:test";
import assert from "node:assert/strict";
import {cellPeriod, cellStep, pulseDuration, pulseFrame} from "../../src/app/learn/heart/pulse.mjs";

test("one beat expands a continuous wall then returns to the same relaxed shape", () => {
  const start = pulseFrame(0);
  const end = pulseFrame(pulseDuration);
  assert.equal(end.wall, start.wall);
  assert.equal(start.strength, 0);
  assert.equal(end.strength, 0);
  assert.deepEqual(pulseFrame(-1), start);
  assert.deepEqual(pulseFrame(pulseDuration + 500), end);
  assert.equal(pulseFrame(pulseDuration / 2).strength, 1);
  assert.equal(pulseFrame(pulseDuration / 2).center, 230);
  assert.ok(pulseFrame(pulseDuration * .78).center > 375);
  assert.equal(end.drift, cellStep);
  assert.ok(end.drift < (end.center-start.center)/10);
  assert.equal(cellPeriod % cellStep, 0);
});

test("no edge movement, backtracking or abrupt recoil between frames", () => {
  let previous;
  for (let i = 0; i <= 138; i++) {
    const {wall, center, strength, drift} = pulseFrame(i * pulseDuration / 138);
    assert.ok(wall.startsWith("M0 39 Q0 39.00"));
    assert.ok(wall.endsWith("Q460 39 460 39"));
    const y = Array.from(wall.matchAll(/Q\d+ ([.\d]+) /g), m => Number(m[1]));
    assert.equal(y.length, 47);
    assert.ok(y.every(v => v >= 23 && v <= 39));
    if (previous) {
      assert.ok(center >= previous.center && center-previous.center < 5);
      assert.ok(drift >= previous.drift && drift-previous.drift < .4);
      assert.ok(Math.abs(strength-previous.strength) < .07);
      assert.ok(y.every((v,j) => Math.abs(v-previous.y[j]) < 1.5));
    }
    previous = {center, strength, drift, y};
  }
});

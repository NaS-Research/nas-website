import assert from "node:assert/strict";
import test from "node:test";
import { HOME_MODEL_ROSTER } from "../../src/lib/anatomy-studio/home-model-roster.mjs";
import { getModelOfTheDay } from "../../src/lib/anatomy-studio/model-of-the-day.mjs";
import { PUBLIC_STUDIO_ORGANS } from "../../src/lib/anatomy-studio/public-registry.mjs";

const modelAt = (time) => getModelOfTheDay(HOME_MODEL_ROSTER, new Date(time)).id;

test("the first featured model is Alveoli and midnight in Chicago changes the selection", () => {
  assert.equal(modelAt("2026-12-13T05:59:59Z"), "alveolar-acinus");
  assert.equal(modelAt("2026-12-13T06:00:00Z"), "normal-rbc");
  assert.equal(modelAt("2026-12-14T05:59:59Z"), "normal-rbc");
  assert.notEqual(modelAt("2027-03-15T04:59:59Z"), modelAt("2027-03-15T05:00:00Z"));
});

test("every eligible model appears once per cycle and is available in public Anatomy Studio", () => {
  const days = HOME_MODEL_ROSTER.map((_, index) => modelAt(Date.UTC(2026, 11, 12 + index, 12)));
  assert.equal(new Set(days).size, HOME_MODEL_ROSTER.length);
  assert.equal(modelAt(Date.UTC(2026, 11, 12 + days.length, 12)), days[0]);
  for (const model of HOME_MODEL_ROSTER) {
    const studioEntry = PUBLIC_STUDIO_ORGANS.find((entry) => entry.id === model.id && entry.publicationApproved);
    assert.ok(studioEntry);
    assert.equal(model.asset.deliveryURL, studioEntry.deliveryURL);
    assert.equal(model.asset.sourceSHA256, studioEntry.sourceSHA256);
    assert.deepEqual(model.asset.structures, studioEntry.structures);
    assert.match(model.image, /^\//);
    assert.ok(model.description && model.alt);
  }
  assert.equal(getModelOfTheDay([]), null);
});

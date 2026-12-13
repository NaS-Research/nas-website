import assert from "node:assert/strict";
import test from "node:test";
import { HOME_MODEL_ROSTER } from "../../src/lib/anatomy-studio/home-model-roster.mjs";
import { getModelOfTheDay, getNextChicagoMidnight } from "../../src/lib/anatomy-studio/model-of-the-day.mjs";
import { PUBLIC_STUDIO_ORGANS } from "../../src/lib/anatomy-studio/public-registry.mjs";

import { INSTITUTE_MODEL_ROSTER } from "../../src/lib/anatomy-studio/institute-model-roster.mjs";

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

test("the Institute rotates through the public anatomy catalog with model-specific media", () => {
  assert.deepEqual(INSTITUTE_MODEL_ROSTER.map(model => model.id), PUBLIC_STUDIO_ORGANS.map(model => model.id));
  const days = INSTITUTE_MODEL_ROSTER.map((_, index) => (
    getModelOfTheDay(INSTITUTE_MODEL_ROSTER, new Date(Date.UTC(2026, 11, 12 + index, 12))).id
  ));
  assert.equal(new Set(days).size, INSTITUTE_MODEL_ROSTER.length);
  for (const model of INSTITUTE_MODEL_ROSTER) {
    assert.match(model.image, /^\//);
    assert.ok(model.description && model.alt);
    assert.ok(model.asset.publicationApproved && model.asset.rights.publicWebsiteUseAuthorized);
  }
});

test("the next Chicago midnight handles spring and fall time changes", () => {
  const midnight = (now) => new Date(getNextChicagoMidnight(new Date(now))).toISOString();
  assert.equal(midnight("2026-12-13T05:59:59.999Z"), "2026-12-13T06:00:00.000Z");
  assert.equal(midnight("2027-03-14T06:00:00Z"), "2027-03-15T05:00:00.000Z");
  assert.equal(midnight("2027-11-07T05:00:00Z"), "2027-11-08T06:00:00.000Z");
});

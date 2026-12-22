import assert from "node:assert/strict";
import test from "node:test";
import { cvaRelease } from "../../src/data/cvaRelease.mjs";
import { matchesResearchArea, researchAreaGroup } from "../../src/data/researchTaxonomy.mjs";
import { listedResearch } from "../../src/lib/latestPublicResearch.mjs";
import { researchArticlesByScientificArea } from "../../src/lib/researchArticlesByScientificArea.mjs";

test("overview and both library URLs find all published Genomics aliases", () => {
  const canonical = "Genomics & Personalized Medicine";
  const now = new Date("2026-12-21T23:00:00Z");
  const fixture = { ...cvaRelease, slug: "full-label-fixture", area: canonical };
  const unrelated = { ...fixture, slug: "other-area-fixture", area: "Oncology" };
  const unlisted = { ...fixture, slug: "unlisted-fixture", visibility: "unlisted" };
  const items = [cvaRelease, fixture, unrelated, unlisted];
  const expected = [cvaRelease.slug, fixture.slug].sort();
  const slugs = result => result.map(article => article.slug).sort();

  assert.equal(cvaRelease.area, "Genomics");
  assert.equal(researchAreaGroup(canonical), cvaRelease.area);
  assert.equal(researchAreaGroup("Community"), "Institutional");
  assert.deepEqual(slugs(researchArticlesByScientificArea(items, now).get(canonical)), expected);
  for (const area of [cvaRelease.area, canonical]) {
    const url = new URL("/research?area=" + encodeURIComponent(area), "https://nasresearch.bio");
    const selected = researchAreaGroup(url.searchParams.get("area"));
    assert.deepEqual(slugs(listedResearch(items, now).filter(article => matchesResearchArea(article, selected))), expected);
  }
});

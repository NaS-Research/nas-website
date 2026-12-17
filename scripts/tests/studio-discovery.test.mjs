import test from 'node:test';
import assert from 'node:assert/strict';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {nextStudioDiscovery} from '../../src/lib/anatomy-studio/studio-discovery.mjs';

test('Discover shows the entire published library across visits before repeating a model', () => {
  let state;
  const displayed = [];
  const catalogIds = PUBLIC_STUDIO_MODELS.map(model => model.id).sort();
  for (let i = 0; i < Math.ceil(catalogIds.length / 3); i++) {
    const next = nextStudioDiscovery(PUBLIC_STUDIO_MODELS, state, () => 0.5);
    const ids = next.models.map(model => model.id);
    assert.equal(ids.length, 3);
    assert.equal(new Set(ids).size, 3);
    displayed.push(...ids);
    state = JSON.parse(JSON.stringify(next.state));
  }

  assert.deepEqual(displayed.slice(0, catalogIds.length).sort(), catalogIds);
  assert.equal(state.remaining.length, catalogIds.length * 2 - displayed.length);
});

test('Discover reshuffles when the catalog changes and handles small catalogs', () => {
  const catalog = [{id:'first'}, {id:'second'}, {id:'third'}, {id:'fourth'}];
  const previous = nextStudioDiscovery(catalog, null, () => 0).state;
  const changedCatalog = [{id:'new'}, catalog[1]];
  const result = nextStudioDiscovery(changedCatalog, previous, () => 0.9);
  assert.deepEqual(result.models, changedCatalog);
  assert.deepEqual(nextStudioDiscovery([], result.state).models, []);
  assert.equal(nextStudioDiscovery(catalog, previous, () => 0.5).models.length, 3);
  assert.notDeepEqual(
    nextStudioDiscovery(catalog, null, () => 0).models,
    nextStudioDiscovery(catalog, null, () => 0.9).models,
  );
});

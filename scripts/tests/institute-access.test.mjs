import assert from 'node:assert/strict';
import test from 'node:test';
import {
  instituteReturnPath, instituteReturnWithAnchor, instituteSignInHref, instituteToolApi, instituteToolPath,
} from '../../src/lib/auth/institute-access.mjs';

import { guestDrugLabelAllowed, guestDrugLibraryHref, guestDrugSlug } from '../../src/lib/auth/guest-drug-library.mjs';
import { reserveGuestModel, studioGuestHref, studioGuestStorageKey } from '../../src/lib/anatomy-studio/guest-preview.mjs';

test('allows any three published models per guest preview history and reopens seen models', () => {
  const known = new Set(['sun', 'whole-tongue', 'octopus-arm-cutaway', 'bronchial-tree']);
  const first = reserveGuestModel([], 'bronchial-tree', known);
  const second = reserveGuestModel(first.models, 'sun', known);
  const third = reserveGuestModel(second.models, 'octopus-arm-cutaway', known);
  assert.deepEqual(third, {status: 'allowed', models: ['bronchial-tree', 'sun', 'octopus-arm-cutaway']});
  assert.deepEqual(reserveGuestModel(third.models, 'sun', known), third);
  assert.deepEqual(reserveGuestModel(third.models, 'whole-tongue', known), {status: 'limit', models: third.models});
  assert.deepEqual(reserveGuestModel([null, 'private', 'sun', 'sun'], 'private', known), {status: 'unknown', models: ['sun']});
  assert.equal(studioGuestHref('octopus-arm-cutaway'), '/institute/3d-studio?model=octopus-arm-cutaway');
  assert.equal(studioGuestHref('//external.example'), '/institute/3d-studio');
  assert.equal(studioGuestHref(null, 'library'), '/institute/3d-studio?view=library');
  assert.equal(studioGuestHref('eosinophil', 'library'), '/institute/3d-studio?model=eosinophil');
  assert.equal(studioGuestHref(null, '//external.example'), '/institute/3d-studio');
  assert.equal(instituteToolPath('/institute/3d-studio'), false);
  assert.equal(instituteToolPath('/learn/anatomy'), true);
  assert.equal(new URL(instituteSignInHref('/learn/anatomy?model=whole-tongue'), 'https://nasresearch.bio').searchParams.get('next'), '/institute/3d-studio?model=whole-tongue');
});

test('opening Studio without a model preserves any existing guest allowance', () => {
  const known = new Set(['heart', 'sun', 'eosinophil', 'whole-tongue']);
  assert.equal(studioGuestStorageKey, 'nas-studio-guest-models');
  assert.deepEqual(reserveGuestModel([], null, known), {status:'unknown', models:[]});
  assert.deepEqual(reserveGuestModel(['sun', 'eosinophil'], null, known),
    {status:'unknown', models:['sun', 'eosinophil']});
  assert.deepEqual(reserveGuestModel(['sun', 'eosinophil'], 'whole-tongue', known),
    {status:'allowed', models:['sun', 'eosinophil', 'whole-tongue']});
});

test('protects known Institute pages, static tools and Drug Library APIs', () => {
  for (const path of [
    '/learn/library', '/learn/anatomy', '/learn/resources', '/learn/respiratory', '/learn/albuterol', '/learn/saliva', '/learn/lipoproteins',
    '/learn/watch', '/learn/pharmacy', '/learn/pharmacy/drugs/albuterol',
    '/learn/pharmacy/modules/test', '/learn/body-atlas/index.html',
    '/learn/interactive/test', '/institute/library', '/institute/pharmacy/modules/test',
    '/institute/body-atlas/index.html', '/nicole',
  ]) assert.equal(instituteToolPath(path), true, path);
  for (const path of ['/api/drugs/profile', '/api/drugs/search']) {
    assert.equal(instituteToolApi(path), true, path);
  }
});

test('leaves the guest landing, public research and published GLBs reachable', () => {
  for (const path of [
    '/institute', '/institute/drug-library/metformin', '/research/example', '/products', '/review/token/article.html',
    '/studio/anatomy/model.glb', '/learn/pharmacy/models/albuterol.glb',
  ]) assert.equal(instituteToolPath(path), false, path);
});

test('keeps the requested model and lesson destination across sign-in and signup', () => {
  const returnPath = '/learn/anatomy?model=whole-tongue#viewer';
  const login = new URL(instituteSignInHref(returnPath, 'signup'), 'https://nasresearch.bio');
  assert.equal(login.pathname, '/login');
  assert.equal(login.searchParams.get('mode'), 'signup');
  assert.equal(login.searchParams.get('next'), '/institute/3d-studio?model=whole-tongue#viewer');
  assert.equal(instituteReturnPath('/learn/respiratory?_rsc=abc#gas-exchange'), '/institute/respiratory#gas-exchange');
  assert.equal(instituteReturnPath('/account'), '/account');
  assert.equal(instituteReturnPath('/account#saved-items'), '/account#saved-items');
  assert.equal(instituteReturnPath('/account#settings'), '/account#settings');
  assert.equal(instituteReturnWithAnchor('/learn/saliva', '#duct-modification'), '/institute/saliva#duct-modification');
});

test('rejects external, ambiguous and unapproved returns', () => {
  for (const path of [
    '', 'https://nasresearch.bio/account', '//external.example', '/\\external.example',
    '/%2f%2fexternal.example', '/learn/%2e%2e/account', '/learn/../account',
    '/admin', '/account/admin', '/institute/medical-terminology', '/login', '/auth/callback', '/learn/pharmacy/models/file.glb', '/research',
  ]) assert.equal(instituteReturnPath(path), null, path);
  assert.equal(instituteSignInHref('//external.example'), '/login');
});

test('preserves direct lesson anchors through login and account creation', () => {
  const path = '/institute/respiratory';
  for (const anchor of ['#exchange', '#school/airways']) {
    const next = instituteReturnWithAnchor(path, anchor);
    assert.equal(next, path + anchor);
    const signup = new URL(instituteSignInHref(next, 'signup'), 'https://nasresearch.bio');
    assert.equal(signup.searchParams.get('next'), next);
  }
  assert.equal(instituteReturnWithAnchor(path + '#case', '#exchange'), path + '#case');
  assert.equal(instituteReturnWithAnchor('/learn/pharmacy/drugs/albuterol', '#albuterol-3d'),
    '/institute/drug-library/albuterol#albuterol-3d');
  assert.equal(instituteReturnWithAnchor(null, '#exchange'), null);
  assert.equal(instituteReturnWithAnchor(path, '#unexpected=value'), path);
  assert.equal(instituteReturnWithAnchor(path, '#//other.example'), path);
});


test('guest Drug Library paths preserve the selected profile and reject other tools', () => {
  assert.equal(guestDrugLibraryHref('/learn/pharmacy/drugs'), '/institute/drug-library');
  assert.equal(guestDrugLibraryHref('/learn/pharmacy/drugs/albuterol'), '/institute/drug-library/albuterol');
  assert.equal(guestDrugSlug('/institute/drug-library/albuterol'), 'albuterol');
  for (const route of ['/learn/pharmacy/atlas', '/learn/pharmacy/drugs/../atlas', '/learn/pharmacy/drugs/%2Fmetformin']) {
    assert.equal(guestDrugLibraryHref(route), null);
  }
  assert.equal(guestDrugSlug('/institute/drug-library/albuterol/other'), null);
  assert.equal(new URL(instituteSignInHref('/learn/pharmacy/drugs/metformin', 'signup'), 'https://nasresearch.bio').searchParams.get('next'), '/institute/drug-library/metformin');
});

test('official labels are available to guests only for the selected profile', () => {
  assert.equal(guestDrugLabelAllowed('albuterol', ' Albuterol '), true);
  assert.equal(guestDrugLabelAllowed('albuterol', 'metformin'), false);
  assert.equal(guestDrugLabelAllowed(undefined, 'albuterol'), false);
});


test('updates rendered URLs while preserving existing saved-item keys and media paths', async () => {
  const {default:routes} = await import('../../src/lib/auth/institute-routes.cjs');
  for (const path of ['/learn/pharmacy/atlas', '/learn/pharmacy/quinolones',
    '/learn/pharmacy/modules/owner-only', '/learn/pharmacy/drugs']) {
    assert.equal(routes.memberItemKey(routes.canonicalInstitutePath(path)), path);
  }
  for (const path of ['/learn/insulin/narration/insulin', '/learn/insulin/cover',
    '/learn/body-atlas/viewer.js', '/learn/pharmacy/models/a.glb',
    '/learn/pharmacy/drugs/metformin/unknown', '/learn/pharmacy/unknown.glb']) {
    assert.equal(routes.canonicalInstitutePath(path), path);
  }
  const {safeSearchHref} = await import('../../src/lib/site-search/engine.mjs');
  for (const path of ['/institute/respiratory', '/institute/3d-studio?model=heart',
    '/institute/drug-library/metformin', '/institute/pharmacy/atlas']) {
    assert.equal(safeSearchHref(path), true, path);
  }
  for (const path of ['/account/admin', '/institute/medical-terminology',
    '/institute/pharmacy/modules/owner-only']) {
    assert.equal(safeSearchHref(path), false, path);
  }
});

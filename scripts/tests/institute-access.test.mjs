import assert from 'node:assert/strict';
import test from 'node:test';
import {
  instituteReturnPath, instituteReturnWithAnchor, instituteSignInHref, instituteToolApi, instituteToolPath,
} from '../../src/lib/auth/institute-access.mjs';

test('protects known Institute pages, static tools and Drug Library APIs', () => {
  for (const path of [
    '/learn/library', '/learn/anatomy', '/learn/resources', '/learn/respiratory',
    '/learn/watch', '/learn/pharmacy', '/learn/pharmacy/drugs/albuterol',
    '/learn/pharmacy/modules/test', '/learn/body-atlas/index.html',
    '/learn/interactive/test', '/nicole',
  ]) assert.equal(instituteToolPath(path), true, path);
  for (const path of ['/api/drugs/profile', '/api/drugs/search']) {
    assert.equal(instituteToolApi(path), true, path);
  }
});

test('leaves the guest landing, public research and published GLBs reachable', () => {
  for (const path of [
    '/institute', '/research/example', '/products', '/review/token/article.html',
    '/studio/anatomy/model.glb', '/learn/pharmacy/models/albuterol.glb',
  ]) assert.equal(instituteToolPath(path), false, path);
});

test('keeps the requested model and lesson destination across sign-in and signup', () => {
  const returnPath = '/learn/anatomy?model=whole-tongue#viewer';
  const login = new URL(instituteSignInHref(returnPath, 'signup'), 'https://nasresearch.bio');
  assert.equal(login.pathname, '/login');
  assert.equal(login.searchParams.get('mode'), 'signup');
  assert.equal(login.searchParams.get('next'), returnPath);
  assert.equal(instituteReturnPath('/learn/respiratory?_rsc=abc#gas-exchange'), '/learn/respiratory#gas-exchange');
  assert.equal(instituteReturnPath('/account'), '/account');
});

test('rejects external, ambiguous and unapproved returns', () => {
  for (const path of [
    '', 'https://nasresearch.bio/account', '//external.example', '/\\external.example',
    '/%2f%2fexternal.example', '/learn/%2e%2e/account', '/learn/../account',
    '/admin', '/login', '/auth/callback', '/learn/pharmacy/models/file.glb', '/research',
  ]) assert.equal(instituteReturnPath(path), null, path);
  assert.equal(instituteSignInHref('//external.example'), '/login');
});

test('preserves direct lesson anchors through login and account creation', () => {
  const path = '/learn/respiratory';
  for (const anchor of ['#exchange', '#school/airways']) {
    const next = instituteReturnWithAnchor(path, anchor);
    assert.equal(next, path + anchor);
    const signup = new URL(instituteSignInHref(next, 'signup'), 'https://nasresearch.bio');
    assert.equal(signup.searchParams.get('next'), next);
  }
  assert.equal(instituteReturnWithAnchor(path + '#case', '#exchange'), path + '#case');
  assert.equal(instituteReturnWithAnchor('/learn/pharmacy/drugs/albuterol', '#albuterol-3d'),
    '/learn/pharmacy/drugs/albuterol#albuterol-3d');
  assert.equal(instituteReturnWithAnchor(null, '#exchange'), null);
  assert.equal(instituteReturnWithAnchor(path, '#unexpected=value'), path);
  assert.equal(instituteReturnWithAnchor(path, '#//other.example'), path);
});

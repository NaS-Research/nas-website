const institutePages = new Set([
  '/learn/albuterol', '/learn/anatomy', '/learn/library', '/learn/resources', '/learn/respiratory', '/learn/saliva', '/learn/saturn-rings', '/learn/lipoproteins', '/learn/insulin', '/learn/withdrawal-reflex', '/learn/milliequivalents', '/learn/watch', '/nicole',
]);

export const instituteReturnCookie = 'nas-institute-return';

function within(path, root) {
  return path === root || path.startsWith(root + '/');
}

export function instituteToolPath(pathname) {
  if (typeof pathname !== 'string') return false;
  const path = pathname.replace(/\/+$/, '');
  if (institutePages.has(path)) return true;
  if (within(path, '/learn/body-atlas') || within(path, '/learn/interactive')) return true;
  // The public article embeds the same published pharmacy GLBs as 3D Studio.
  return within(path, '/learn/pharmacy') && !within(path, '/learn/pharmacy/models');
}

export function instituteToolApi(pathname) {
  return pathname === '/api/drugs/profile' || pathname === '/api/drugs/search';
}

export function instituteReturnPath(value) {
  if (typeof value !== 'string' || value.length > 1500 || !value.startsWith('/') ||
      value.startsWith('//') || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
  const [rawPath] = value.split(/[?#]/, 1);
  if (rawPath.includes('%') || rawPath.includes('//') || /(?:^|\/)\.{1,2}(?:\/|$)/.test(rawPath)) return null;
  const url = new URL(value, 'https://nasresearch.bio');
  if (url.origin !== 'https://nasresearch.bio') return null;
  const path = url.pathname.replace(/\/+$/, '');
  if (path !== '/account' && path !== '/institute' && !instituteToolPath(path)) return null;
  url.searchParams.delete('_rsc');
  return url.pathname + url.search + url.hash;
}

// A browser keeps the fragment locally when a direct lesson URL redirects to login.
// Carry only simple section IDs or legacy track/section pairs, never provider data.
export function instituteReturnWithAnchor(destination, fragment) {
  const path = instituteReturnPath(destination);
  if (!path || path.includes('#') || !/^#[a-z0-9_-]+(?:\/[a-z0-9_-]+)?$/i.test(fragment)) return path;
  return instituteReturnPath(path + fragment) || path;
}

export function instituteSignInHref(value, mode) {
  const next = instituteReturnPath(value);
  const params = new URLSearchParams();
  if (mode) params.set('mode', mode);
  if (next) params.set('next', next);
  return params.size ? '/login?' + params : '/login';
}

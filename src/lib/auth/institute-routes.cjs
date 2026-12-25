const institutePages = [
  '/institute/albuterol',
  '/institute/pharmacogenomics',
  '/institute/heart',
  '/institute/insulin',
  '/institute/library',
  '/institute/lipoproteins',
  '/institute/milliequivalents',
  '/institute/pharmacy-practice',
  '/institute/resources',
  '/institute/respiratory',
  '/institute/saliva',
  '/institute/saturn-rings',
  '/institute/watch',
  '/institute/withdrawal-reflex',
  '/institute/pharmacy',
  '/institute/pharmacy/atlas',
  '/institute/pharmacy/review',
  '/institute/body-atlas/index.html',
  '/institute/body-atlas/journey.html',
];
const drugLibraryPath = '/institute/drug-library';
const legacyDrugLibraryPath = '/learn/pharmacy/drugs';
const studioPath = '/institute/3d-studio';

const legacyRoutes = [
  ['/learn', '/institute'],
  ['/learn/anatomy', studioPath],
  [legacyDrugLibraryPath, drugLibraryPath],
  [legacyDrugLibraryPath + '/:slug', drugLibraryPath + '/:slug'],
  ...institutePages.map(path => ['/learn' + path.slice('/institute'.length), path]),
  ['/learn/pharmacy/modules/:slug', '/institute/pharmacy/modules/:slug'],
  ['/learn/pharmacy/:slug((?!models$)[a-z0-9-]+)', '/institute/pharmacy/:slug'],
];

function within(path, root) {
  return path === root || path.startsWith(root + '/');
}

function canonicalInstitutePath(path) {
  if (path === '/learn') return '/institute';
  if (path === '/learn/anatomy') return studioPath;
  if (typeof path !== 'string') return path;
  if (path === legacyDrugLibraryPath) return drugLibraryPath;
  if (/^\/learn\/pharmacy\/drugs\/[a-z0-9-]+$/.test(path)) return drugLibraryPath + path.slice(legacyDrugLibraryPath.length);
  if (!path.startsWith('/learn/')) return path;
  const candidate = '/institute' + path.slice('/learn'.length);
  if (institutePages.includes(candidate) || /^\/institute\/pharmacy\/(?:modules\/)?[a-z0-9-]+$/.test(candidate) &&
      !within(path, '/learn/pharmacy/models')) return candidate;
  return path;
}

// Existing saved items are keyed by their original path in member_items.
function memberItemKey(path) {
  if (typeof path !== 'string') return path;
  if (within(path, drugLibraryPath)) return legacyDrugLibraryPath + path.slice(drugLibraryPath.length);
  if (within(path, '/institute/pharmacy')) return '/learn' + path.slice('/institute'.length);
  return path;
}

module.exports = {institutePages, legacyRoutes, drugLibraryPath, legacyDrugLibraryPath, studioPath, canonicalInstitutePath, memberItemKey, within};

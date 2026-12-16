export const drugLibraryPath = '/learn/pharmacy/drugs';
export const guestDrugLibraryPath = '/institute/drug-library';
export const guestDrugCookie = 'nas-institute-guest-drug';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function guestDrugLibraryHref(pathname) {
 if (pathname === drugLibraryPath) return guestDrugLibraryPath;
 const slug = pathname.startsWith(drugLibraryPath + '/') ? pathname.slice(drugLibraryPath.length + 1) : '';
 return slug.length <= 100 && slugPattern.test(slug) ? guestDrugLibraryPath + '/' + slug : null;
}

export function guestDrugSlug(pathname) {
 const slug = pathname.startsWith(guestDrugLibraryPath + '/') ? pathname.slice(guestDrugLibraryPath.length + 1) : '';
 return slug.length <= 100 && slugPattern.test(slug) ? slug : null;
}

export function guestDrugLabelAllowed(generic, requestedName) {
 return Boolean(generic && typeof requestedName === 'string' && generic.toLowerCase() === requestedName.trim().toLowerCase());
}

import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { authReady } from './lib/auth/config.mjs';
import instituteRoutes from './lib/auth/institute-routes.cjs';
import { isTerminologyOwner } from './lib/ownerTerminology.mjs';
import { medicalTerminologyPrivateNotice } from './lib/medicalTerminologyPrivateNotice.mjs';
import { instituteSignInHref, instituteToolApi, instituteToolPath } from './lib/auth/institute-access.mjs';
import { guestDrugCookie, guestDrugLabelAllowed, guestDrugLibraryPath, guestDrugSlug } from './lib/auth/guest-drug-library.mjs';
import { getCoreDrug } from './data/drugLibrary.js';
export async function proxy(request) {
 const {pathname, search} = request.nextUrl;
 // Netlify can run Proxy before Next's redirects. Canonicalize legacy pages
 // before access checks so guests reach the same preview and sign-in flow.
 if (pathname.startsWith('/learn')) {
  const canonical = instituteRoutes.canonicalInstitutePath(pathname);
  if (canonical !== pathname) {
   const destination = request.nextUrl.clone();
   destination.pathname = canonical;
   return NextResponse.redirect(destination, 308);
  }
 }
 const ownerPreview = pathname === '/institute/medical-terminology' || pathname === '/account/admin/medical-terminology';
 // Only this educational page is public. Other previews/APIs retain their
 // existing authentication and ownership gates.
 if (pathname === '/institute/clinical-signs') {
  return NextResponse.next({request, headers:{'X-Robots-Tag':'noindex, follow'}});
 }
 const protectedPage = instituteToolPath(pathname);
 const protectedApi = instituteToolApi(pathname);
 let response = NextResponse.next({request});
 // The article and signed-in Studio share these public web GLBs.
 if (pathname === '/learn/pharmacy/models' || pathname.startsWith('/learn/pharmacy/models/')) return response;
 let authenticated = false;
 let ownerAuthenticated = false;
 if (authReady()) {
  const client = createServerClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{
   cookieOptions:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/'},
   cookies:{getAll:()=>request.cookies.getAll(),setAll:values=>{
    values.forEach(({name,value})=>request.cookies.set(name,value));
    response=NextResponse.next({request});
    values.forEach(({name,value,options})=>response.cookies.set(name,value,options));
   }}
  });
  try {
   const {data, error} = await client.auth.getUser();
   authenticated = !error && Boolean(data?.user?.id) && !data.user.is_anonymous;
   if (ownerPreview) ownerAuthenticated = authenticated && isTerminologyOwner(data.user);
  } catch (error) {
   if (!protectedPage && !protectedApi && !ownerPreview) throw error;
  }
 }
 if (ownerPreview) {
  if (!ownerAuthenticated) {
   const denied = new NextResponse(medicalTerminologyPrivateNotice, {status:404, headers:{
    'Content-Type':'text/html; charset=utf-8',
    'X-Content-Type-Options':'nosniff',
   }});
   response.cookies.getAll().forEach(cookie => denied.cookies.set(cookie));
   response = denied;
  }
  response.headers.set('Cache-Control','private, no-store');
  response.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
  response.headers.set('Netlify-CDN-Cache-Control','no-store');
  response.headers.set('CDN-Cache-Control','no-store');
  response.headers.set('Referrer-Policy','no-referrer');
  return response;
 }
 const guestSlug = guestDrugSlug(pathname);
 const guestLibrary = pathname === guestDrugLibraryPath || Boolean(guestSlug);
 const selectedDrug = getCoreDrug(request.cookies.get(guestDrugCookie)?.value);
 const isPrefetch = request.headers.has('next-router-prefetch') ||
  [request.headers.get('purpose'),request.headers.get('sec-purpose')].some(value => value?.includes('prefetch'));
 const guestApi = request.method === 'GET' && (pathname === '/api/drugs/search' ||
  (pathname === '/api/drugs/profile' && guestDrugLabelAllowed(selectedDrug?.generic, request.nextUrl.searchParams.get('name'))));
 if (!authenticated && guestSlug && !selectedDrug && request.method === 'GET' && !isPrefetch && getCoreDrug(guestSlug)) {
  const authCookies = response.cookies.getAll();
  request.cookies.set(guestDrugCookie, guestSlug);
  response = NextResponse.next({request});
  authCookies.forEach(cookie => response.cookies.set(cookie));
  response.cookies.set(guestDrugCookie, guestSlug, {path:'/', httpOnly:true, sameSite:'lax',
   secure:process.env.NODE_ENV==='production', maxAge:60 * 60 * 24 * 365});
 } else if ((protectedPage || (protectedApi && !guestApi)) && !authenticated) {
  const denied = protectedApi
   ? NextResponse.json({error:'Sign in to use the Drug Library.'}, {status:401})
   : NextResponse.redirect(new URL(instituteSignInHref(pathname + search), request.url));
  response.cookies.getAll().forEach(cookie => denied.cookies.set(cookie));
  response = denied;
 }
 response.headers.set('Cache-Control','private, no-store');
 if (protectedPage || guestLibrary) response.headers.set('X-Robots-Tag','noindex, nofollow');
 return response;
}
export const config={matcher:['/login','/institute','/institute/medical-terminology','/institute/clinical-signs','/institute/3d-studio','/institute/drug-library/:path*','/account/:path*','/learn','/institute/albuterol','/institute/insulin','/institute/library','/institute/lipoproteins','/institute/milliequivalents','/institute/pharmacogenomics','/institute/heart','/institute/pharmacy-practice','/institute/resources','/institute/respiratory','/institute/saliva','/institute/saturn-rings','/institute/watch','/institute/withdrawal-reflex','/institute/pharmacy/:path*','/institute/body-atlas/:path*','/learn/albuterol','/learn/anatomy','/learn/library','/learn/resources','/learn/respiratory','/learn/saliva', '/learn/saturn-rings', '/learn/lipoproteins', '/learn/insulin', '/learn/withdrawal-reflex', '/learn/milliequivalents','/learn/pharmacogenomics','/learn/heart','/learn/pharmacy-practice','/learn/watch','/learn/pharmacy/:path*','/learn/body-atlas/:path*','/learn/interactive/:path*','/api/drugs/search','/api/drugs/profile','/auth/:path*','/api/member','/nicole','/api/nicole/:path*','/api/admin/:path*']};

import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { authReady } from './lib/auth/config.mjs';
import { instituteSignInHref, instituteToolApi, instituteToolPath } from './lib/auth/institute-access.mjs';
import { studioGuestHref } from './lib/anatomy-studio/guest-preview.mjs';
export async function proxy(request) {
 const {pathname, search} = request.nextUrl;
 const protectedPage = instituteToolPath(pathname);
 const protectedApi = instituteToolApi(pathname);
 let response = NextResponse.next({request});
 // The article and signed-in Studio share these public web GLBs.
 if (pathname === '/learn/pharmacy/models' || pathname.startsWith('/learn/pharmacy/models/')) return response;
 let authenticated = false;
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
  } catch (error) {
   if (!protectedPage && !protectedApi) throw error;
  }
 }
 if ((protectedPage || protectedApi) && !authenticated) {
  const guestPage = pathname === '/learn/anatomy' ? studioGuestHref(request.nextUrl.searchParams.get('model')) : null;
  const denied = protectedApi
   ? NextResponse.json({error:'Sign in to use the Drug Library.'}, {status:401})
   : NextResponse.redirect(new URL(guestPage ?? instituteSignInHref(pathname + search), request.url));
  response.cookies.getAll().forEach(cookie => denied.cookies.set(cookie));
  response = denied;
 }
 response.headers.set('Cache-Control','private, no-store');
 if (protectedPage) response.headers.set('X-Robots-Tag','noindex, nofollow');
 return response;
}
export const config={matcher:['/login','/institute','/account/:path*','/learn/anatomy','/learn/library','/learn/resources','/learn/respiratory','/learn/watch','/learn/pharmacy/:path*','/learn/body-atlas/:path*','/learn/interactive/:path*','/api/drugs/search','/api/drugs/profile','/auth/:path*','/api/member','/nicole','/api/nicole/:path*','/api/admin/:path*']};

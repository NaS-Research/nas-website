import {NextResponse} from 'next/server';
import {authClient} from '@/lib/auth/server';
import {authReady,siteOrigin} from '@/lib/auth/config.mjs';
import {instituteReturnCookie,instituteReturnPath} from '@/lib/auth/institute-access.mjs';
export async function GET(request) {
 if(!authReady()) return NextResponse.redirect(new URL('/login',request.url));
 const url=new URL(request.url),code=url.searchParams.get('code');
 let destination='/login?error=callback';
 if(code){
  const client=await authClient();
  const {error}=await client.auth.exchangeCodeForSession(code);
  if(!error) destination=url.searchParams.get('next')==='reset' ? '/login?mode=update' : instituteReturnPath(request.cookies.get(instituteReturnCookie)?.value) || '/institute';
 }
 const response=NextResponse.redirect(new URL(destination,siteOrigin()));
 response.cookies.delete(instituteReturnCookie);
 response.headers.set('Cache-Control','private, no-store');
 return response;
}

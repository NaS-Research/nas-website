import {authReady} from '@/lib/auth/config.mjs';
import {authClient} from '@/lib/auth/server';
import {loadOwnerTerminology} from '@/lib/ownerTerminology.server';
import {selectFeaturedTerminology} from '@/lib/featured-terminology.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const headers = {
  'Cache-Control':'private, no-store',
  'CDN-Cache-Control':'no-store',
  'Netlify-CDN-Cache-Control':'no-store',
  'Vary':'Cookie',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
};

export async function GET() {
  if (!authReady()) return Response.json({error:'Not found'},{status:404,headers});
  // The shared reader validates the session with Auth, pins the owner, and uses RLS.
  const dictionary = await loadOwnerTerminology(authClient);
  if (!dictionary) return Response.json({error:'Not found'},{status:404,headers});
  return Response.json({terms:selectFeaturedTerminology(dictionary.terms)},{headers});
}

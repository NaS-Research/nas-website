import {authReady} from '@/lib/auth/config.mjs';
import {authClient} from '@/lib/auth/server';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import {publishedGlossary} from '@/lib/public-glossary.mjs';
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
  // Do not read the private dictionary to populate a navigation card.
  try {
    const client=await authClient();
    const {data,error}=await client.auth.getUser();
    if (!error && isTerminologyOwner(data?.user)) {
      return Response.json({terms:selectFeaturedTerminology(publishedGlossary)},{headers});
    }
  } catch { /* A failed session check is a denial. */ }
  return Response.json({error:'Not found'},{status:404,headers});
}

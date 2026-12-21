import {readQueue} from '@/lib/clinical-relations/server';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store',
  'Netlify-CDN-Cache-Control':'no-store','Vary':'Cookie','X-Robots-Tag':'noindex, nofollow, noarchive'};
export async function GET() {
  const result=await readQueue();
  if (!result) return new Response(null,{status:404,headers});
  return Response.json(result,{headers});
}

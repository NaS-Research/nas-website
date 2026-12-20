import { authReady } from '@/lib/auth/config.mjs';
import { authClient } from '@/lib/auth/server';
import { isTerminologyOwner } from '@/lib/ownerTerminology.mjs';
import { getTerminologyAudioSigner, isTerminologyAudioId } from '@/lib/terminologyAudioS3.mjs';

export const dynamic='force-dynamic';
const privacy={
  'Cache-Control':'private, no-store',
  'CDN-Cache-Control':'no-store',
  'Netlify-CDN-Cache-Control':'no-store',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
};

export async function GET(request,{params}) {
  const deny=()=>new Response(null,{status:404,headers:privacy});
  try {
    const {term}=await params;
    if (!authReady() || !isTerminologyAudioId(term)) return deny();
    const client=await authClient();
    const {data,error}=await client.auth.getUser();
    if (error || !isTerminologyOwner(data?.user)) return deny();
    const signer=getTerminologyAudioSigner();
    if (signer) {
      const pointer=await client.from('institute_owner_terminology_audio_s3')
        .select('sha256').eq('term_id',term).maybeSingle();
      if (!pointer.error && pointer.data) {
        const url=await signer.sign(term,pointer.data.sha256,request.method);
        return new Response(null,{status:307,headers:{...privacy,Location:url}});
      }
    }
    const row=await client.from('institute_owner_terminology_audio').select('audio_base64').eq('term_id',term).maybeSingle();
    if (row.error || !row.data?.audio_base64) return deny();
    const bytes=Buffer.from(row.data.audio_base64,'base64');
    if (!bytes.length || bytes.length>281250) return deny();
    const headers={...privacy,'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};
    const range=request.headers.get('range');
    if (!range) return new Response(bytes,{headers:{...headers,'Content-Length':String(bytes.length)}});
    const match=/^bytes=(\d{0,12})-(\d{0,12})$/.exec(range);
    const unsatisfiable=()=>new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+bytes.length}});
    if (!match || (!match[1] && !match[2])) return unsatisfiable();
    const first=match[1] ? Number(match[1]) : Math.max(0,bytes.length-Number(match[2]));
    const last=match[1] && match[2] ? Math.min(bytes.length-1,Number(match[2])) : bytes.length-1;
    if (first>last || first>=bytes.length) return unsatisfiable();
    return new Response(bytes.subarray(first,last+1),{status:206,headers:{...headers,
      'Content-Length':String(last-first+1),'Content-Range':`bytes ${first}-${last}/${bytes.length}`},
    });
  } catch {return deny();}
}

export const HEAD=GET;

import {film} from "../../film.mjs";
import {memberClient} from "../../access";
import {sections} from "../../catalog.mjs";
import {createHash} from "node:crypto";
import transcripts from "../../narration.json";

export const dynamic="force-dynamic";
const privacy={
  "Cache-Control":"private, no-store", "CDN-Cache-Control":"no-store",
  "Netlify-CDN-Cache-Control":"no-store", "X-Robots-Tag":"noindex, noarchive",
  "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer"
};
export async function GET(request,{params}){
  const deny=()=>new Response(null,{status:404,headers:privacy});
  try{
    const {lesson}=await params;
    if(!film || !sections.includes(lesson) || !transcripts[lesson]?.transcript?.trim()) return deny();
    const client = await memberClient();
    if(!client) return deny();
    const {data, error} = await client.from("learn_lesson_narration")
      .select("audio_base64").eq("module", "pharmacogenomics").eq("lesson", lesson).maybeSingle();
    if(error || !data?.audio_base64) return deny();
    const bytes = Buffer.from(data.audio_base64, "base64");
    const size=bytes.length;
    if(size!==transcripts[lesson].bytes || createHash("sha256").update(bytes).digest("hex")!==transcripts[lesson].sha256) return deny();
    const headers={...privacy,"Accept-Ranges":"bytes","Content-Type":"audio/mpeg"};
    const range=request.headers.get("range");
    if(!range)return new Response(bytes,{headers:{...headers,"Content-Length":String(size)}});
    const invalid=()=>new Response(null,{status:416,headers:{...privacy,"Content-Range":"bytes */"+size}});
    const match=/^bytes=(\d{0,12})-(\d{0,12})$/.exec(range);
    if(!match||(!match[1]&&!match[2]))return invalid();
    const first=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
    const last=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
    if(first>last||first>=size)return invalid();
    return new Response(bytes.subarray(first,last+1),{status:206,headers:{
      ...headers,"Content-Range":"bytes "+first+"-"+last+"/"+size,"Content-Length":String(last-first+1)
    }});
  }catch{return deny()}
}

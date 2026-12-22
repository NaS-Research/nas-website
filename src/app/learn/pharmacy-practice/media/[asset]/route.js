import {readFile} from "node:fs/promises";
import {memberClient} from "../../access";

// Static file paths keep the reviewed media in the server bundle only.
const files=new Map([
  ["antibody.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/antibody.mp4")],
  ["cap.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/cap.webp")],
  ["counter.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/counter.webp")],
  ["cuff.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/cuff.webp")],
  ["inspection.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/inspection.mp4")],
  ["kidney.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/kidney.webp")],
  ["labels.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/labels.webp")],
  ["pickup.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/pickup.mp4")],
  ["readings.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/readings.mp4")],
  ["reports.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/reports.webp")],
  ["request.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/request.webp")],
  ["return.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/return.webp")],
  ["review.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/review.mp4")],
  ["rounds.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/rounds.mp4")],
  ["safety.mp4",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/safety.mp4")],
  ["trial.webp",()=>readFile(process.cwd()+"/src/app/learn/pharmacy-practice/_assets/trial.webp")],
]);

export const dynamic="force-dynamic";
const privacy={
  "Cache-Control":"private, no-store", "CDN-Cache-Control":"no-store",
  "Netlify-CDN-Cache-Control":"no-store", "X-Robots-Tag":"noindex, noarchive",
  "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer"
};
export async function GET(request,{params}){
  const deny=()=>new Response(null,{status:404,headers:privacy});
  try{
    const {asset}=await params;
    if(!files.has(asset) || !await memberClient())return deny();
    const bytes=await files.get(asset)();
    const size=bytes.length;
    if(!size)return deny();
    const headers={...privacy,"Accept-Ranges":"bytes","Content-Type":asset.endsWith(".mp4")?"video/mp4":"image/webp"};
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

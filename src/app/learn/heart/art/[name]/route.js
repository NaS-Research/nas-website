import {readFile} from "node:fs/promises";
import {memberClient} from "../../access";

const headers = {"Cache-Control":"private, no-store","X-Robots-Tag":"noindex","X-Content-Type-Options":"nosniff"};
export async function GET(request,{params}){
  const {name}=await params;
  if(!/^(filling|pumping)(640|1344)\.webp$/.test(name) || !await memberClient()){
    return new Response(null,{status:404,headers});
  }
  const bytes=await readFile(process.cwd()+"/src/app/learn/heart/plates/"+name);
  return new Response(bytes,{headers:{...headers,"Content-Type":"image/webp"}});
}

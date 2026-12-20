import {readFile} from "node:fs/promises";
import {memberClient} from "../access";
export async function GET(){
 if(!await memberClient())return new Response(null,{status:404});
 const bytes=await readFile(process.cwd()+"/src/app/learn/insulin/cover.svg");
 return new Response(bytes,{headers:{"Content-Security-Policy":"default-src 'none'; sandbox","Content-Type":"image/svg+xml","Cache-Control":"private, no-store"}});
}

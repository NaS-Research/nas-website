import illustration from "./illustration";
import {memberClient} from "../access";
export async function GET(){
 if(!await memberClient())return new Response(null,{status:404});
 return new Response(illustration,{headers:{"Content-Security-Policy":"default-src 'none'; sandbox","Content-Type":"image/svg+xml","Cache-Control":"private, no-store","CDN-Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}

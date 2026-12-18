import {authClient} from '@/lib/auth/server';
import {isSiteOrigin} from '@/lib/auth/config.mjs';
import {normalize} from '@/lib/learning/summary.mjs';

export const dynamic = 'force-dynamic';
const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'private, no-store','Netlify-CDN-Cache-Control':'no-store'}});
async function session() {
  const client = await authClient();
  const {data:{user},error} = await client.auth.getUser();
  return !error && user && !user.is_anonymous ? {client,user} : null;
}
export async function GET(request) {
  const auth = await session();
  if (!auth) return reply({},401);
  const module = new URL(request.url).searchParams.get('module');
  let query = auth.client.from('learning_progress').select('module,snapshot,revision,updated_at,hidden').eq('user_id',auth.user.id);
  if (module) query = query.eq('module',module);
  const {data,error} = await query.order('updated_at',{ascending:false});
  if (error) return reply({},503);
  const rows = data.flatMap(row=>{
    const result = normalize(row.module,row.snapshot);
    if (!result) return [];
    return [{...result.card,hidden:row.hidden,revision:row.revision,updatedAt:row.updated_at,...(module?{state:result.state}:{})}];
  });
  return reply({userId:auth.user.id,rows});
}

export async function POST(request) {
  if (!isSiteOrigin(request.headers.get('origin'))) return reply({},403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({},415);
  const auth = await session();
  if (!auth) return reply({},401);
  const chunks = [];
  let length=0;
  for await (const part of request.body || []) {
    length += part.byteLength;
    if (length>60000) return reply({},413);
    chunks.push(part);
  }
  let body;
  try { body=JSON.parse(Buffer.concat(chunks).toString()); } catch {return reply({},400);}
  if (body?.userId!==auth.user.id) return reply({},409);
  const {module,revision,state} = body;
  if (!Number.isSafeInteger(revision) || revision<0) return reply({},400);
  if (typeof module!=='string' || !/^[a-z-]{1,48}$/.test(module)) return reply({},400);
  const visibilityOnly = typeof body.hidden==='boolean';
  const clean = visibilityOnly ? null : normalize(module,state);
  if (visibilityOnly ? (!revision || state!==undefined) : (!clean || (!revision && !clean.card.started && !clean.card.saved))) return reply({},400);
  const db = auth.client.from('learning_progress');
  const write = revision===0 ? db.insert({module,snapshot:clean.state})
    : db.update(visibilityOnly ? {hidden:body.hidden} : {snapshot:clean.state}).eq('user_id',auth.user.id).eq('module',module).eq('revision',revision);
  const {data,error} = await write.select('revision').maybeSingle();
  if (error && error.code!=='23505') return reply({},503);
  return data ? reply({revision:data.revision}) : reply({},409);
}

import instituteRoutes from '@/lib/auth/institute-routes.cjs';
import {NextResponse} from 'next/server';
import {authReady,isSiteOrigin} from '@/lib/auth/config.mjs';
import {authClient} from '@/lib/auth/server';
import {adminSession} from '@/lib/auth/admin';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import {memberInitials} from '@/lib/member/presentation.mjs';
import {memberCatalog} from '@/lib/member/catalog';
import {validateMutation} from '@/lib/member/validation.mjs';
export const dynamic='force-dynamic';
const respond=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
async function session(){
 if(!authReady())return null;
 const client=await authClient();const {data:{user},error}=await client.auth.getUser();
 return error||!user?null:{client,user};
}
const {canonicalInstitutePath, memberItemKey} = instituteRoutes;
const currentItem = item => item ? {...item,path:canonicalInstitutePath(item.path)} : null;
const enrich = row => ({...row,path:canonicalInstitutePath(row.path),item:currentItem(memberCatalog.get(row.path))});
const archivedModule = path => typeof path === 'string' && path.startsWith('/learn/pharmacy/modules/');
// Discoverable only to the same verified owner as the two preview routes.
const footerPreviewLinks = [
 {label:'Medical Terminology',href:'/institute/medical-terminology'},
 {label:'Clinical Signs',href:'/institute/clinical-signs'},
];
export async function GET(request){
 const path=memberItemKey(new URL(request.url).searchParams.get('path'));
 const publicCurrent=archivedModule(path)?null:memberCatalog.get(path)||null;
 try {
  const auth=await adminSession();
  if(!auth.user)return respond({error:'Sign in to save your work.',authenticated:false,current:currentItem(publicCurrent)},401);
  const role=auth.isAdmin?'admin':null;
  const current=auth.isAdmin?memberCatalog.get(path)||null:publicCurrent;
  const accountInitials=memberInitials(auth.user);
  const ownerFooter=isTerminologyOwner(auth.user)?{footerPreviewLinks}:{};
  const {data,error}=await auth.client.from('member_items').select('*').eq('user_id',auth.user.id).order('updated_at',{ascending:false});
  if(error)return respond({error:'Your account storage is not available yet. Please try again later.',authenticated:true,role,accountInitials,current:currentItem(current),...ownerFooter},503);
  const items=data.filter(row=>memberCatalog.has(row.path) && (!archivedModule(row.path) || (auth.isAdmin && row.path===path)));
  return respond({authenticated:true,role,accountInitials,userId:auth.user.id,items:items.map(enrich),current:currentItem(current),...ownerFooter});
 }catch{return respond({error:'Unable to load your workspace. Please try again.',current:currentItem(publicCurrent)},503);}
}
export async function POST(request){
 // The hosting adapter can pass an internal URL to this handler.
 if(!isSiteOrigin(request.headers.get('origin')))return respond({error:'Invalid request origin.'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return respond({error:'JSON required.'},415);
 try {
  const auth=await session(); if(!auth)return respond({error:'Your session has ended. Sign in again to save.'},401);
  const reader=request.body?.getReader();let size=0;const chunks=[];
  if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>70000){await reader.cancel();return respond({error:'This entry is too large.'},413);}chunks.push(value);}}
  const text=Buffer.concat(chunks).toString('utf8');
  let body,data;
  try{body=JSON.parse(text);if(body.userId!==auth.user.id)return respond({error:'Your account changed. Reload before saving.'},409);}catch{return respond({error:'Invalid entry.'},400);}
  const path=memberItemKey(body.path);
  if(archivedModule(path)){
   const {data:membership,error:roleError}=await auth.client.from('admin_members').select('role').eq('user_id',auth.user.id).maybeSingle();
   if(roleError||membership?.role!=='admin')return respond({error:'This module is unavailable.'},404);
  }
  try{data=validateMutation({...body,path},memberCatalog.get(path));}catch(e){return respond({error:e.message||'Invalid entry.'},400);}
  const {data:row,error}=await auth.client.rpc('update_member_item',{p_path:path,p_action:body.action,p_data:data});
  if(error)return respond({error:'Changes could not be saved. Please try again.'},503);
  return respond({item:enrich(row)});
 }catch{return respond({error:'Unable to save. Please try again.'},503);}
}

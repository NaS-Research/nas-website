import {notFound,redirect} from 'next/navigation';
import {queueSession} from '@/lib/clinical-relations/server';
export const dynamic='force-dynamic';
export const metadata={title:'NaS Admin',robots:{index:false,follow:false,nocache:true}};
export default async function Page(){
  if(!await queueSession())notFound();
  redirect('/account/admin#library');
}

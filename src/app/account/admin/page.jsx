import {redirect,notFound} from 'next/navigation';
import {adminSession} from '@/lib/auth/admin';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import ActivityConsole from '@/components/admin/ActivityConsole';

export const dynamic='force-dynamic';
export const metadata={title:'NaS Admin',robots:{index:false,follow:false,nocache:true}};

export default async function AdminPage(){
  const session=await adminSession();
  if(!session.user)redirect('/login');
  if(!session.isAdmin||!isTerminologyOwner(session.user))notFound();
  return <ActivityConsole initialNow={Date.now()} checklistReports={[]}/>;
}

import {notFound,redirect} from 'next/navigation';
import {queueSession} from '@/lib/clinical-relations/server';

export const dynamic='force-dynamic';
export const revalidate=0;
export const metadata={robots:{index:false,follow:false,nocache:true}};

// Preserve owner bookmarks without serving private vocabulary on an Institute page.
export default async function OwnerBookmark({searchParams}) {
  if (!await queueSession()) notFound();
  const params=await searchParams;
  const query=new URLSearchParams();
  for (const key of ['term','q','search','query']) {
    const value=params?.[key];
    if (typeof value==='string' && value) query.set(key,value);
  }
  redirect('/account/admin/medical-terminology'+(query.size?'?'+query:''));
}

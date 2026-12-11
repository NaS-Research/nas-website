import {publicSearchIndex} from '@/lib/site-search/catalog.mjs';
import {learnerTopicIndex} from '@/lib/member/learning-discovery.mjs';
import Footer from "@/components/Footer";
import MemberHome from "@/components/member/MemberHome";
import Link from 'next/link';
import {memberName,memberFirstName} from '@/lib/member/presentation.mjs';
import {redirect} from 'next/navigation';
import {adminSession} from '@/lib/auth/admin';
import {authReady,emailEnabled} from '@/lib/auth/config.mjs';
import {signOut} from '@/app/login/actions';
import '@/app/login/auth.css';
export const metadata={title:'Your workspace | NaS',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AccountPage({searchParams}){
 if(!authReady())redirect('/login');
 const session=await adminSession();const {user}=session;
 if(!user)redirect('/login');
 const displayName=memberName(user);
 const {tab}=await searchParams;
 const collectionTabs = { 'in-progress':'In progress', saved:'Saved', notes:'Notes', history:'History' };
 const collectionTab = typeof tab === 'string' && Object.hasOwn(collectionTabs, tab) ? collectionTabs[tab] : undefined;
 const practiceQuestions = collectionTab ? (await import('@/data/pharmacyCumulativeReview')).pharmacyCumulativeReview : null;
 return (
  <>
   <MemberHome displayName={memberFirstName(user)} accountName={displayName} initialTab={collectionTab}
    openCollections={Boolean(collectionTab)} practiceQuestions={practiceQuestions} learningIndex={learnerTopicIndex(publicSearchIndex)} accountControls={<>{session.isAdmin&&<Link href="/account/admin">Admin activity ↗</Link>}<span className="member-identity">{displayName ? `Signed in as ${displayName}` : 'Signed in'}</span>{emailEnabled()&&<Link href="/login?mode=reset">Reset password</Link>}<form action={signOut}><button>Log out</button></form></>}/>
   <Footer />
  </>
 );
}

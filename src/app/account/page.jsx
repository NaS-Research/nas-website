import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
import {researchReadingIndex} from '@/lib/researchSummaries.mjs';
import {publicSearchIndex} from '@/lib/site-search/catalog.mjs';
import {learnerTopicIndex} from '@/lib/member/learning-discovery.mjs';
import Footer from "@/components/Footer";
import MemberHome from "@/components/member/MemberHome";
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import {memberFirstName} from '@/lib/member/presentation.mjs';
import {memberLearningRecommendations} from '@/lib/member/catalog';
import {redirect} from 'next/navigation';
import {adminSession} from '@/lib/auth/admin';
import {authReady} from '@/lib/auth/config.mjs';
import '@/app/login/auth.css';
export const metadata={title:'NaS Institute | Your workspace',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AccountPage({searchParams}){
 if(!authReady())redirect('/login');
 const {user}=await adminSession();
 if(!user)redirect('/login');
 const {tab, kind}=await searchParams;
 const collectionTabs = { 'in-progress':'In progress', saved:'Saved', notes:'Notes', history:'History' };
 const collectionTab = typeof tab === 'string' && Object.hasOwn(collectionTabs, tab) ? collectionTabs[tab] : undefined;
 const practiceQuestions = collectionTab ? (await import('@/data/pharmacyCumulativeReview')).pharmacyCumulativeReview.map(({ reviewHref, ...question }) => question) : null;
 return (
  <>
   <MemberHome displayName={memberFirstName(user)} initialTab={collectionTab}
    initialSavedType={tab === "saved" && kind === "module" ? "module" : "all"}
    watchSection={<InstituteWatchSection/>} anatomyPreview={<InstituteAnatomyPreview/>} learningRecommendations={memberLearningRecommendations} openCollections={Boolean(collectionTab)} practiceQuestions={practiceQuestions} learningIndex={learnerTopicIndex(publicSearchIndex)} readingIndex={researchReadingIndex(researchItems, researchProjects)}/>
   <Footer />
  </>
 );
}

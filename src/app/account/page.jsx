import {memberBrowsePair} from '@/lib/member/institute-browse.mjs';
import {dailyDrugProfiles} from '@/lib/member/daily-drugs.mjs';
import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
import {researchReadingIndex} from '@/lib/researchSummaries.mjs';
import {researchHighlightCards} from '@/lib/member/research-highlights.mjs';
import {shuffledLearningModules} from '@/lib/publicLearningModules.mjs';
import Footer from "@/components/Footer";
import MemberHome from "@/components/member/MemberHome";
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import {memberFirstName} from '@/lib/member/presentation.mjs';
import {redirect} from 'next/navigation';
import {adminSession} from '@/lib/auth/admin';
import {authReady} from '@/lib/auth/config.mjs';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import '@/app/login/auth.css';
export const metadata={title:'NaS Institute | Your workspace',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AccountPage({searchParams}){
 if(!authReady())redirect('/login');
 const {client,user}=await adminSession();
 if(!user)redirect('/login');
 const {tab, kind}=await searchParams;
 if(tab === 'saved') redirect(kind === 'module' ? '/account#workspace-modules' : '/account#workspace-reading-list');
 const learningModules=shuffledLearningModules();
 const browseModules=await memberBrowsePair(learningModules,client,user);
 return (
  <>
   <MemberHome displayName={memberFirstName(user)} showMedicalTerminology={isTerminologyOwner(user)}
    watchSection={<InstituteWatchSection/>} anatomyPreview={<InstituteAnatomyPreview/>} learningModules={learningModules} browseModules={browseModules} drugProfiles={dailyDrugProfiles()} readingIndex={researchReadingIndex(researchItems, researchProjects)} researchHighlights={researchHighlightCards(researchItems)}/>
   <Footer />
  </>
 );
}

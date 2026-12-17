import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
import {researchReadingIndex} from '@/lib/researchSummaries.mjs';
import {researchHighlightCards} from '@/lib/member/research-highlights.mjs';
import {shuffledLearningModules} from '@/lib/publicLearningModules.mjs';
import Footer from "@/components/Footer";
import MemberHome from "@/components/member/MemberHome";
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import InstituteTerminologySection from '@/components/member/InstituteTerminologySection';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import {memberFirstName} from '@/lib/member/presentation.mjs';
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
 if(tab === 'saved') redirect(kind === 'module' ? '/account#workspace-modules' : '/account#workspace-reading-list');
 return (
  <>
   <MemberHome displayName={memberFirstName(user)}
    terminologySection={isTerminologyOwner(user) ? <InstituteTerminologySection/> : null}
    watchSection={<InstituteWatchSection/>} anatomyPreview={<InstituteAnatomyPreview/>} learningModules={shuffledLearningModules()} readingIndex={researchReadingIndex(researchItems, researchProjects)} researchHighlights={researchHighlightCards(researchItems)}/>
   <Footer />
  </>
 );
}

import {browsePair} from '@/lib/member/institute-browse.mjs';
import {dailyDrugProfiles} from '@/lib/member/daily-drugs.mjs';
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import { instituteMember } from '@/lib/auth/institute-member';
import { isTerminologyOwner } from '@/lib/ownerTerminology.mjs';
import { researchItems } from '@/data/researchLibrary';
import { shuffleResearch } from '@/components/sections/shuffle-research.mjs';
import { researchReadingIndex } from '@/lib/researchSummaries.mjs';
import { shuffledLearningModules } from '@/lib/publicLearningModules.mjs';
import { InstituteGuestHome } from '@/components/member/MemberHome';
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import Footer from '@/components/Footer';

export const metadata = completePageMetadata({
  title: "NaS Institute | Life Science Lessons and Interactive 3D Models",
  description: "Study anatomy, medicines and the solar system with interactive models, guided lessons and science videos from NaS Institute.",
  alternates: { canonical: "/institute" },
});
export const dynamic = 'force-dynamic';

export default async function InstitutePage() {
  const user = await instituteMember();
  const readingIndex = researchReadingIndex(researchItems, []);
  return <>
    <InstituteGuestHome signedIn={Boolean(user)} showMedicalTerminology={Boolean(user && isTerminologyOwner(user))}
      learningModules={browsePair(shuffledLearningModules())}
      drugProfiles={dailyDrugProfiles()}
      reading={shuffleResearch(researchItems).slice(0,3).map(({slug}) => {
        const path = '/research/' + slug;
        return {path, href:path, ...readingIndex[path]};
      })}
      watchSection={<InstituteWatchSection/>}
      anatomyPreview={<InstituteAnatomyPreview/>}/>
    <Footer/>
  </>;
}

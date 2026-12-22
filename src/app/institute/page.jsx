import {browsePair, memberBrowsePair} from '@/lib/member/institute-browse.mjs';
import {dailyDrugProfiles} from '@/lib/member/daily-drugs.mjs';
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import { instituteMemberSession } from '@/lib/auth/institute-member';
import { isTerminologyOwner } from '@/lib/ownerTerminology.mjs';
import { researchItems } from '@/data/researchLibrary';
import { researchProjects } from '@/data/researchProjects';
import { shuffleResearch } from '@/components/sections/shuffle-research.mjs';
import { researchReadingIndex } from '@/lib/researchSummaries.mjs';
import { shuffledLearningModules } from '@/lib/publicLearningModules.mjs';
import MemberHome, { InstituteGuestHome } from '@/components/member/MemberHome';
import {memberFirstName} from '@/lib/member/presentation.mjs';
import {researchHighlightCards} from '@/lib/member/research-highlights.mjs';
import {redirect} from 'next/navigation';
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import ConditionsIndex from '@/components/member/ConditionsIndex';
import {conditions, conditionHref, libraryPath} from './conditions-library/catalog.mjs';
import {conditionCover} from './conditions-library/artwork.mjs';
import Footer from '@/components/Footer';

// Keep full clinical records on the server. The catalog already applies publication rules.
const illustratedConditions = conditions.flatMap(({slug, name, category, summary}) => {
  const href = conditionHref(slug);
  const cover = conditionCover(slug);
  return href && cover ? [{slug, name, category, summary, href, cover}] : [];
});

export const metadata = completePageMetadata({
  title: "NaS Institute | Life Science Lessons and Interactive 3D Models",
  description: "Study anatomy, medicines and the solar system with interactive models, guided lessons and science videos from NaS Institute.",
  alternates: { canonical: "/institute" },
});
export const dynamic = 'force-dynamic';

export default async function InstitutePage({searchParams}) {
  const session = await instituteMemberSession();
  const learningModules = shuffledLearningModules();
  const conditionsIndex = <ConditionsIndex key="conditions-library" items={illustratedConditions} libraryHref={libraryPath}/>;
  if (session) {
    const {client,user} = session;
    const {tab,kind} = await searchParams;
    if (tab === 'saved') redirect(kind === 'module' ? '/institute#workspace-modules' : '/institute#workspace-reading-list');
    const browseModules = await memberBrowsePair(learningModules, client, user);
    return <>
      <MemberHome displayName={memberFirstName(user)} showMedicalTerminology={isTerminologyOwner(user)}
        conditionsIndex={conditionsIndex} watchSection={<InstituteWatchSection/>} anatomyPreview={<InstituteAnatomyPreview/>}
        learningModules={learningModules} browseModules={browseModules} drugProfiles={dailyDrugProfiles()}
        readingIndex={researchReadingIndex(researchItems, researchProjects)} researchHighlights={researchHighlightCards(researchItems)}/>
      <Footer/>
    </>;
  }
  const readingIndex = researchReadingIndex(researchItems, []);
  return <>
    <InstituteGuestHome
      learningModules={browsePair(learningModules)}
      drugProfiles={dailyDrugProfiles()}
      reading={shuffleResearch(researchItems).slice(0,3).map(({slug}) => {
        const path = '/research/' + slug;
        return {path, href:path, ...readingIndex[path]};
      })}
      conditionsIndex={conditionsIndex} watchSection={<InstituteWatchSection/>}
      anatomyPreview={<InstituteAnatomyPreview/>}/>
    <Footer/>
  </>;
}

import { redirect } from 'next/navigation';
import { authReady } from '@/lib/auth/config.mjs';
import { authClient } from '@/lib/auth/server';
import { researchItems } from '@/data/researchLibrary';
import { shuffleResearch } from '@/components/sections/shuffle-research.mjs';
import { researchReadingIndex } from '@/lib/researchSummaries.mjs';
import { publicLearningModules } from '@/lib/publicLearningModules.mjs';
import { InstituteGuestHome } from '@/components/member/MemberHome';
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import Footer from '@/components/Footer';

export const metadata = { title: 'NaS Institute', alternates: { canonical: '/institute' } };
export const dynamic = 'force-dynamic';

export default async function InstitutePage() {
  if (authReady()) {
    const client = await authClient();
    const { data, error } = await client.auth.getUser();
    if (!error && data?.user?.id && !data.user.is_anonymous) redirect('/account');
  }
  const readingIndex = researchReadingIndex(researchItems, []);
  return <>
    <InstituteGuestHome
      learningModules={shuffleResearch(publicLearningModules.map(module => ({...module, slug:module.href})))}
      reading={shuffleResearch(researchItems).slice(0,3).map(({slug}) => {
        const path = '/research/' + slug;
        return {path, href:path, ...readingIndex[path]};
      })}
      watchSection={<InstituteWatchSection/>}
      anatomyPreview={<InstituteAnatomyPreview/>}/>
    <Footer/>
  </>;
}

import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
import {researchReadingIndex} from '@/lib/researchSummaries.mjs';
import {researchHighlightCards} from '@/lib/member/research-highlights.mjs';
import {publicSearchIndex} from '@/lib/site-search/catalog.mjs';
import {learnerTopicIndex} from '@/lib/member/learning-discovery.mjs';
import {notFound} from 'next/navigation';
import MemberPreview from '@/components/member/MemberPreview';
import InstituteWatchSection from '@/components/member/InstituteWatchSection';
import InstituteAnatomyPreview from '@/components/member/InstituteAnatomyPreview';
import {memberCatalog} from '@/lib/member/catalog';
export const dynamic='force-dynamic';
export const metadata={title:'Workspace design preview | NaS',robots:{index:false,follow:false}};
export default function Preview() {
 if (process.env.NODE_ENV !== 'development' && process.env.NAS_WORKSPACE_DESIGN_PREVIEW !== 'true') notFound();
 const sampleLearning = [memberCatalog.get('/learn/pharmacy/drug-formulations-and-routes')];
 return <MemberPreview watchSection={<InstituteWatchSection preview/>} anatomyPreview={<InstituteAnatomyPreview/>} sampleLearning={sampleLearning}
  learningIndex={learnerTopicIndex(publicSearchIndex)}
  readingIndex={researchReadingIndex(researchItems, researchProjects)} researchHighlights={researchHighlightCards(researchItems)}/>;
}

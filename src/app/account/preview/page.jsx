import {researchItems} from '@/data/researchLibrary';
import {researchProjects} from '@/data/researchProjects';
import {researchReadingIndex} from '@/lib/researchSummaries.mjs';
import {publicSearchIndex} from '@/lib/site-search/catalog.mjs';
import {learnerTopicIndex} from '@/lib/member/learning-discovery.mjs';
import {notFound} from 'next/navigation';
import MemberPreview from '@/components/member/MemberPreview';
export const dynamic='force-dynamic';
export const metadata={title:'Workspace design preview | NaS',robots:{index:false,follow:false}};
export default function Preview(){if(process.env.NODE_ENV!=='development'&&process.env.NAS_WORKSPACE_DESIGN_PREVIEW!=='true')notFound();return <MemberPreview learningIndex={learnerTopicIndex(publicSearchIndex)} readingIndex={researchReadingIndex(researchItems, researchProjects)}/>;}

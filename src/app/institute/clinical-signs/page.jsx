import TremorStudy from './public-study/TremorStudy';
import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {exampleKind} from '@/lib/clinical-relations/server';
import {associatedConditions as motionConditions} from './public-study/nystagmus-associations.mjs';
import {notFound} from 'next/navigation';
import Footer from '@/components/Footer';
import ClinicalSignsClient from './ClinicalSignsClient';
import DirectoryMarkup from './public-study/DirectoryMarkup';
import MotionMarkup from './public-study/MotionMarkup';
import HandStudy from './public-study/HandStudy';
import './hand-study.css';
import ComparisonMarkup from './public-study/ComparisonMarkup';
import {clinicalFilters, directoryHref, directoryPath, getClinicalExample} from './public-study/directory.mjs';
import './clinical-signs-public.css';
import './clinical-hives.css';

export async function generateMetadata({searchParams}) {
  const example = getClinicalExample((await searchParams)?.case);
  return {
    title: example ? example.title + ' | Clinical Signs | NaS Institute' : 'Clinical Signs | NaS Institute',
    description: example?.summary ?? 'Explore clinical signs through interactive comparisons of changes in appearance and movement.',
    alternates: {canonical: example ? directoryHref({}, example.id) : directoryPath},
    robots: {index: false, follow: true, googleBot: {index: false, follow: true}},
  };
}

export default async function ClinicalSignsPage({searchParams}) {
  const params = await searchParams;
  const example = getClinicalExample(params?.case);
  if (params?.case !== undefined && !example) notFound();
  const motion = example?.media.type === 'motion';
  return <>
    <ClinicalSignsClient key={example?.id ?? 'directory'} motion={motion}>
      {motion ? <MotionMarkup/> : example?.media.type === 'tremor'
        ? <TremorStudy example={example} backHref={directoryHref(clinicalFilters(params))}/>
        : example?.media.type === 'arm-study'
        ? <HandStudy example={example} backHref={directoryHref(clinicalFilters(params))}/>
        : example
        ? <ComparisonMarkup example={example} backHref={directoryHref(clinicalFilters(params))}/>
        : <DirectoryMarkup key={typeof params?.q==='string'?params.q.slice(0,120):''} initialQuery={typeof params?.q==='string'?params.q.slice(0,120):''} area={params?.area} type={params?.type}/>}
    </ClinicalSignsClient>
    {example && <PublishedReferences from={exampleKind(example)+':'+example.id}
      exclude={(motion ? motionConditions : example.associatedConditions ?? []).map(item=>item.href)}/>}
    <Footer />
  </>;
}

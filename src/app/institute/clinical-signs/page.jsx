import {notFound} from 'next/navigation';
import ClinicalSignsClient from './ClinicalSignsClient';
import DirectoryMarkup from './public-study/DirectoryMarkup';
import MotionMarkup from './public-study/MotionMarkup';
import {clinicalCase} from './public-study/case.mjs';
import './clinical-signs-public.css';

const path='/institute/clinical-signs';
export const metadata={
 title:'Clinical Signs | NaS Institute',
 description:'Explore clinical signs through illustrated, interactive comparisons. Start with right-beating horizontal nystagmus.',
 alternates:{canonical:path},
 robots:{index:false,follow:true,googleBot:{index:false,follow:true}},
};

export default async function ClinicalSignsPage({searchParams}){
 const params=await searchParams;
 const selection=params?.case;
 if(selection!==undefined&&selection!==clinicalCase.id)notFound();
 const motion=selection===clinicalCase.id;
 return <ClinicalSignsClient key={motion?'motion':'directory'} motion={motion}>
  {motion?<MotionMarkup/>:<DirectoryMarkup area={params?.area} type={params?.type}/>}
 </ClinicalSignsClient>;
}

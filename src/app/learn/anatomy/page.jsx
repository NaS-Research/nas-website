import StudioPage from '@/components/anatomy-studio/StudioPage';
import {publicStudioMetadata} from '@/lib/anatomy-studio/public-model-discovery.mjs';

export async function generateMetadata({searchParams}) {
 return {
  ...publicStudioMetadata((await searchParams)?.model),
  robots:{index:false,follow:false},
 };
}

export default function AnatomyStudioPage(){return <StudioPage/>;}

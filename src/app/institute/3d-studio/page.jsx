import Footer from '@/components/Footer';
import { PUBLIC_STUDIO_MODELS } from '@/lib/anatomy-studio/public-registry.mjs';
import { STUDIO_LIBRARY_THUMBNAILS } from '@/lib/anatomy-studio/studio-library-thumbnails.mjs';
import GuestStudioPreview from './GuestStudioPreview';
import './guest-studio.css';

export const metadata = {
  title: '3D Studio Preview',
  description: 'Explore three models from NaS 3D Studio before signing in.',
  alternates: { canonical: '/institute/3d-studio' },
};

const previewModels = PUBLIC_STUDIO_MODELS
  .filter(model => model.deliveryScope === 'nas-public-website' && model.deliveryApproved === true &&
    model.publicationApproved === true && model.rights?.publicWebsiteUseAuthorized === true)
  .map(({ id, label, deliveryURL, deliveryScope, deliveryApproved, publicationApproved, sourceSHA256,
    byteBudget, structures, preserveMaterials, viewProfile, lighting, studioInfo }) => ({
    id, label, description: studioInfo.description, poster: STUDIO_LIBRARY_THUMBNAILS[id],
    asset: { id, label, deliveryURL, deliveryScope, deliveryApproved, publicationApproved, sourceSHA256,
      byteBudget, structures, preserveMaterials, viewProfile, lighting, rights: { publicWebsiteUseAuthorized: true } },
  }));

export default async function GuestStudioPage({ searchParams }) {
  const { model } = await searchParams;
  const requestedModel = previewModels.find(item => item.id === model)?.id;
  return <>
    <div className="nas-shell guest-studio">
      <h1>3D Studio</h1>
      <p>Choose any three models to explore as a guest.</p>
      <GuestStudioPreview models={previewModels} requestedModel={requestedModel}/>
    </div>
    <Footer/>
  </>;
}

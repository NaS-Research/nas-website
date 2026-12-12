import Image from 'next/image';
import InstituteLungExplorer from './InstituteLungExplorer';
import {REGIONS} from '@/lib/anatomy-studio/regions.mjs';
import {PUBLIC_STUDIO_ORGANS} from '@/lib/anatomy-studio/public-registry.mjs';
import {editorialStills} from '@/lib/anatomy-release-preview/editorial-media.mjs';

const lungs = PUBLIC_STUDIO_ORGANS.find(asset => asset.id === 'lungs');
const still = editorialStills.find(image => image.id === 'lungs' && image.sourceModelSHA256 === lungs?.sourceSHA256);

export default function InstituteAnatomyPreview() {
  if (!lungs?.publicationApproved) return null;

  const poster = <Image src={still?.src ?? lungs.thumbnailURL}
    alt={still?.alt ?? 'Model of the lungs'} fill sizes="(max-width: 767px) 92vw, 55vw" unoptimized/>;

  return (
    <section className="workspace-editorial workspace-studio-feature" aria-labelledby="workspace-anatomy-studio">
      <header className="workspace-studio-feature__copy">
        <p className="workspace-studio-feature__label">Anatomy Studio</p>
        <h2 id="workspace-anatomy-studio">A closer look at every breath.</h2>
        <p className="workspace-studio-feature__description">
          Follow the airway into the lungs and see how the two sides differ.
        </p>
      </header>
      <InstituteLungExplorer asset={lungs} poster={poster} regions={REGIONS[lungs.id]}/>
    </section>
  );
}

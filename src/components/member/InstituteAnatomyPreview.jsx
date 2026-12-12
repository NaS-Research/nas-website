import Image from 'next/image';
import Link from 'next/link';
import InlineModelPreview from '@/components/anatomy-studio/InlineModelPreview';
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
      <figure className="workspace-studio-feature__figure">
        <InlineModelPreview className="workspace-studio-feature__art" asset={lungs} poster={poster}/>
        <figcaption className="workspace-studio-feature__hint">Drag to rotate</figcaption>
      </figure>
      <div className="workspace-studio-feature__copy">
        <p className="workspace-studio-feature__label">Anatomy Studio</p>
        <h2 id="workspace-anatomy-studio">A closer look at every breath.</h2>
        <p className="workspace-studio-feature__description">
          Follow the trachea as it branches into the right and left lungs.
          Turn the model to see how the two lungs differ in shape.
        </p>
        <Link className="workspace-editorial__more" href={`/learn/anatomy?model=${lungs.id}`}>
          Open in Anatomy Studio <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

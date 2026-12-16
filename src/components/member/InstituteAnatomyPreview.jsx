import Image from 'next/image';
import Link from 'next/link';
import InstituteModelExplorer from './InstituteModelExplorer';
import {INSTITUTE_MODEL_ROSTER} from '@/lib/anatomy-studio/institute-model-roster.mjs';
import {getModelOfTheDay} from '@/lib/anatomy-studio/model-of-the-day.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '@/lib/anatomy-studio/studio-library-thumbnails.mjs';
import {PUBLIC_STUDIO_MODELS} from '@/lib/anatomy-studio/public-registry.mjs';

const collectionPreview = ['heart', 'blue-dasher', 'sun'];

export default function InstituteAnatomyPreview({guestPreview = false} = {}) {
  const initialModel = getModelOfTheDay(INSTITUTE_MODEL_ROSTER);
  if (!initialModel) return null;
  const modelHref = '/learn/anatomy?model=' + encodeURIComponent(initialModel.id);

  return (
    <section className="workspace-editorial workspace-studio-feature" aria-labelledby="workspace-anatomy-studio">
      <header className="workspace-studio-feature__copy">
        <p className="workspace-studio-feature__label">3D Studio</p>
        <h2 id="workspace-anatomy-studio">Model of the Day</h2>
        <p className="workspace-studio-feature__description">Explore a different 3D model every day.</p>
      </header>
      {guestPreview ? <div className="workspace-studio-feature__explorer" data-model={initialModel.id}>
        <figure className="workspace-studio-feature__figure">
          <Link className="workspace-studio-feature__art workspace-studio-feature__art--guest" href={modelHref}
            aria-label={'Open ' + initialModel.asset.label + ' in 3D Studio'}>
            {initialModel.image && <Image src={initialModel.image} alt="" fill sizes="(max-width: 740px) 100vw, 60vw" style={{objectFit:'contain'}}/>}
          </Link>
        </figure>
        <div className="workspace-studio-feature__details">
          <p className="workspace-studio-feature__eyebrow">{initialModel.category}</p>
          <div className="workspace-studio-feature__region">
            <h3>{initialModel.asset.label}</h3>
            <p>{initialModel.description}</p>
          </div>
          <Link className="workspace-studio-feature__open" href={modelHref}>
            Open in 3D Studio
          </Link>
        </div>
      </div> : <InstituteModelExplorer models={INSTITUTE_MODEL_ROSTER} initialModel={initialModel}/>}
      <Link className="workspace-studio-entry" href="/learn/anatomy?view=library" prefetch={false}>
        <span className="workspace-studio-entry__copy">
          <strong>Explore 3D Studio</strong>
          <span>Browse the full collection of {PUBLIC_STUDIO_MODELS.length} interactive models.</span>
        </span>
        <span className="workspace-studio-entry__preview" aria-hidden="true">
          {collectionPreview.map(id => <span key={id}>
            <Image src={STUDIO_LIBRARY_THUMBNAILS[id]} alt="" fill sizes="(max-width: 580px) 28vw, 112px"/>
          </span>)}
        </span>
        <span className="workspace-studio-entry__arrow" aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

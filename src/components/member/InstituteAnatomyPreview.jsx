import Image from 'next/image';
import Link from 'next/link';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import InstituteModelExplorer from './InstituteModelExplorer';
import {INSTITUTE_MODEL_ROSTER} from '@/lib/anatomy-studio/institute-model-roster.mjs';
import {getModelOfTheDay} from '@/lib/anatomy-studio/model-of-the-day.mjs';

export default function InstituteAnatomyPreview({guestPreview = false} = {}) {
  const initialModel = getModelOfTheDay(INSTITUTE_MODEL_ROSTER);
  if (!initialModel) return null;

  return (
    <section className="workspace-editorial workspace-studio-feature" aria-labelledby="workspace-anatomy-studio">
      <header className="workspace-studio-feature__copy">
        <p className="workspace-studio-feature__label">3D Studio</p>
        <h2 id="workspace-anatomy-studio">Model of the Day</h2>
        <p className="workspace-studio-feature__description">Explore a different 3D model every day.</p>
      </header>
      {guestPreview ? <div className="workspace-studio-feature__explorer" data-model={initialModel.id}>
        <figure className="workspace-studio-feature__figure">
          <Link className="workspace-studio-feature__art workspace-studio-feature__art--guest" href={instituteSignInHref('/learn/anatomy?model=' + encodeURIComponent(initialModel.id))}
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
          <Link className="workspace-studio-feature__open" href={instituteSignInHref('/learn/anatomy?model=' + encodeURIComponent(initialModel.id))}>
            Open in 3D Studio
          </Link>
        </div>
      </div> : <InstituteModelExplorer models={INSTITUTE_MODEL_ROSTER} initialModel={initialModel}/>}
    </section>
  );
}

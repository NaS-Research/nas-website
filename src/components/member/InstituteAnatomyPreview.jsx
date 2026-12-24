import Image from 'next/image';
import Link from 'next/link';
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
          <div className="workspace-studio-feature__art">
            {initialModel.image && <Image src={initialModel.image} alt={initialModel.alt} unoptimized fill sizes="(max-width: 740px) 100vw, 60vw" style={{objectFit:'contain'}}/>}
          </div>
        </figure>
        <div className="workspace-studio-feature__details">
          <p className="workspace-studio-feature__eyebrow">{initialModel.category}</p>
          <div className="workspace-studio-feature__region">
            <h3>{initialModel.asset.label}</h3>
            <p>{initialModel.description}</p>
            <Link href={initialModel.href} prefetch={false}>Open in 3D Studio</Link>
          </div>
        </div>
      </div> : <InstituteModelExplorer models={INSTITUTE_MODEL_ROSTER} initialModel={initialModel}/>}
      <div className="workspace-studio-entry">
        <Link className="workspace-studio-entry__link" href="/institute/3d-studio?view=library" prefetch={false}>
          Explore 3D Studio <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

import InstituteModelExplorer from './InstituteModelExplorer';
import {INSTITUTE_MODEL_ROSTER} from '@/lib/anatomy-studio/institute-model-roster.mjs';
import {getModelOfTheDay} from '@/lib/anatomy-studio/model-of-the-day.mjs';

export default function InstituteAnatomyPreview() {
  const initialModel = getModelOfTheDay(INSTITUTE_MODEL_ROSTER);
  if (!initialModel) return null;

  return (
    <section className="workspace-editorial workspace-studio-feature" aria-labelledby="workspace-anatomy-studio">
      <header className="workspace-studio-feature__copy">
        <p className="workspace-studio-feature__label">Anatomy Studio</p>
        <h2 id="workspace-anatomy-studio">Model of the Day</h2>
        <p className="workspace-studio-feature__description">Explore a different 3D model every day.</p>
      </header>
      <InstituteModelExplorer models={INSTITUTE_MODEL_ROSTER} initialModel={initialModel}/>
    </section>
  );
}

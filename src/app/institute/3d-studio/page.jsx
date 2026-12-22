import {instituteMember} from '@/lib/auth/institute-member';
import StudioPage from '@/components/anatomy-studio/StudioPage';
import SearchBreadcrumbs from '@/components/SearchBreadcrumbs';
import {PUBLIC_STUDIO_PATH, publicStudioMetadata, publicStudioSearchRecords} from '@/lib/anatomy-studio/public-model-discovery.mjs';

export async function generateMetadata({searchParams}) {
  return publicStudioMetadata((await searchParams)?.model);
}

export default async function InstituteStudioPage({searchParams}) {
  const member = await instituteMember();
  const metadata = publicStudioMetadata((await searchParams)?.model);
  const selected = publicStudioSearchRecords.find(model =>
    new URL(model.href, 'https://nasresearch.bio').href === metadata.alternates.canonical);
  const trail = [['NaS Institute', '/institute'], ['3D Studio', PUBLIC_STUDIO_PATH]];
  if (selected) trail.push([selected.title, selected.href]);

  return <>
    <SearchBreadcrumbs trail={trail} />
    <noscript>
      <section className="nas-shell" style={{paddingBlock:'7rem 2rem'}}>
        <h1>{selected?.title ?? 'NaS 3D Studio'}</h1>
        <p>{selected?.description ?? metadata.description}</p>
        <p>Enable JavaScript to rotate and zoom the models.</p>
        {selected ? <a href={PUBLIC_STUDIO_PATH}>Browse all models</a> :
          <ul>{publicStudioSearchRecords.map(model =>
            <li key={model.href}><a href={model.href}>{model.title}</a></li>)}</ul>}
      </section>
    </noscript>
    <StudioPage guestPreview={!member}/>
  </>;
}

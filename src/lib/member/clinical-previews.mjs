import {directoryHref, findClinicalExamples} from '../../app/institute/clinical-signs/public-study/directory.mjs';
import {publicRecord} from '../site-search/engine.mjs';

function eligible(item) {
  return publicRecord(item) && !item.scheduled && !item.hidden && item.approved !== false &&
    !item.placeholder && !item.broken && !/draft|scheduled|unpublished|archived|pending|reject/i.test(
      [item.status, item.publicationStatus, item.visibility].join(' '));
}

// Homepage motion is approved separately from publication of a sign.
// Register only the exact reviewed animation and its matching case here.
// Directory comparisons, thumbnails and models never qualify by themselves.
const approvedMotion = new Map([
  ['urticaria', {
    renderer: 'macro',
    matches: media => media.type === 'comparison' &&
      media.model === '/clinical-signs/urticaria/v08r3-r04/hives-comparison.glb' &&
      media.views?.length === 2 && ['typical', 'with-hives'].every((id, index) => {
        const view = media.views[index];
        return view?.id === id && eligible(view) && view.label && view.alt &&
          view.asset === '/clinical-signs/urticaria/v08r3-r03-light01/' + id + '.png';
      }),
    assets: {
      motion: '/clinical-signs/urticaria/institute-04/wheals.mp4',
      poster: '/clinical-signs/urticaria/institute-04/wheals.webp',
      alt: 'A close view of the same patch of skin with raised, irregular pink welts and paler centers.',
    },
  }],
  ['horizontal-jerk-nystagmus', {
    renderer: 'gaze',
    matches: media => media.type === 'motion' && media.rig === 'frontal-two-eye-pivots' &&
      media.waveform === 'schematic-right-beating',
    description: 'In this example of nystagmus, both eyes drift slowly to one side, then quickly return.',
  }],
]);

export function signPreviews(records = findClinicalExamples('', {})) {
  const previews = [];
  for (const record of records) {
    const preview = approvedMotion.get(record?.id);
    if (!preview || !eligible(record) || record.type !== 'Sign' || !record.title ||
        !eligible(record.media) || !preview.matches(record.media) ||
        previews.some(item => item.id === record.id)) continue;
    const {id, title} = record;
    previews.push({id, title, href: directoryHref({}, id),
      renderer: preview.renderer, description: preview.description ?? record.summary,
      ...preview.assets,
      ...(preview.renderer === 'ankle' ? {views: record.media.views.map(({asset, label, alt}) => ({asset, label, alt}))} : {})});
  }
  return previews;
}

export function chooseSign(pool, previous, random = Math.random) {
  const choices = pool.length > 1 ? pool.filter(sign => sign.id !== previous) : pool;
  return choices[Math.floor(random() * choices.length)] ?? null;
}

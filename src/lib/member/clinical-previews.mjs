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
  ['peripheral-edema', {
    renderer: 'ankle',
    matches: media => media.type === 'comparison' && media.views?.length === 2 &&
      ['typical', 'edema'].every((id, i) => {
        const view = media.views[i];
        return view?.id === id && eligible(view) && view.label && view.alt &&
          view.asset === '/clinical-signs/peripheral-edema/foot-v06/detail-' + id + '.webp';
      }),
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
      ...(preview.renderer === 'ankle' ? {views: record.media.views.map(({asset, label, alt}) => ({asset, label, alt}))} : {})});
  }
  return previews;
}

export function chooseSign(pool, previous, random = Math.random) {
  const choices = pool.length > 1 ? pool.filter(sign => sign.id !== previous) : pool;
  return choices[Math.floor(random() * choices.length)] ?? null;
}

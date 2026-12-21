import {directoryHref, findClinicalExamples} from '../../app/institute/clinical-signs/public-study/directory.mjs';
import {publicRecord} from '../site-search/engine.mjs';

function eligible(item) {
  return publicRecord(item) && !item.scheduled && !item.hidden && item.approved !== false &&
    !item.placeholder && !item.broken && !/draft|scheduled|unpublished|archived|pending|reject/i.test(
      [item.status, item.publicationStatus, item.visibility].join(' '));
}

// The public directory supplies both the copy and the exact two comparison
// views. Do not surface staging files, models or unrelated stock imagery.
export function signPreviews(records = findClinicalExamples('', {})) {
  const previews = [];
  for (const record of records) {
    if (!eligible(record) || record.type !== 'Sign' || !record.title || !record.definition ||
        !/^[a-z0-9-]+$/.test(record.id) || !eligible(record.media) ||
        previews.some(item => item.id === record.id)) continue;
    const {id, title, media} = record;
    const href = directoryHref({}, id);
    if (id === 'horizontal-jerk-nystagmus' && media.type === 'motion' && media.rig === 'frontal-two-eye-pivots') {
      previews.push({id, title, href, description:'In this example of nystagmus, both eyes drift slowly to one side, then quickly return.'});
      continue;
    }
    const {views} = media;
    if (media.type !== 'comparison' || views?.length !== 2 || views[0]?.id !== 'typical' ||
        !views.every(view => eligible(view) && view.label && view.alt && view.asset?.startsWith('/clinical-signs/' + id + '/') &&
          /^\/clinical-signs\/[a-z0-9_/-]+\.(webp|png|jpe?g|avif)$/i.test(view.asset) &&
          !/placeholder|preview|draft|fallback|rejected/i.test(view.asset)) || views[0].asset === views[1].asset) continue;
    previews.push({id, title, href, description:record.definition,
      views:views.map(({label, alt, asset}) => ({label, alt, asset})),
      aspect:media.width && media.height ? media.width + ' / ' + media.height : '8 / 9'});
  }
  return previews;
}

export function chooseSign(pool, previous, random = Math.random) {
  const choices = pool.length > 1 ? pool.filter(sign => sign.id !== previous) : pool;
  return choices[Math.floor(random() * choices.length)] ?? null;
}

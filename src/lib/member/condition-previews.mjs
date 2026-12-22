import {conditions, conditionHref} from '../../app/institute/conditions-library/catalog.mjs';
import {conditionCover} from '../../app/institute/conditions-library/artwork.mjs';
import {shuffleResearch} from '../../components/sections/shuffle-research.mjs';
import {released, validId} from '../clinical-relations/publication.mjs';

// Called once by the dynamic Institute page. Send only the selected public fields.
export function conditionPreviews(records = conditions, {
  hrefFor = conditionHref, coverFor = conditionCover, random = Math.random,
} = {}) {
  const cards = new Map();
  for (const record of records) {
    if (!released(record) || record.scheduled || record.approved === false || record.broken) continue;
    const {slug, name, category, summary} = record;
    if (!validId(slug) || !name?.trim() || cards.has(slug)) continue;
    const href = hrefFor(slug);
    const cover = coverFor(slug);
    if (href && cover) cards.set(slug, {slug, name, category, summary, href, cover});
  }
  // An empty history gives an independent Fisher–Yates shuffle on each request.
  return shuffleResearch([...cards.values()], [], random).slice(0, 7);
}

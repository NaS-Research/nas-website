import {coreDrugs} from '../../data/drugLibrary.js';
import {profileCovers} from '../../data/drugProfileCovers.mjs';
import {publicRecord} from '../site-search/engine.mjs';

const chicago = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric',
});
function dayNumber(date) {
  const {year, month, day} = Object.fromEntries(chicago.formatToParts(date).map(part => [part.type, part.value]));
  return Date.UTC(year, month - 1, day) / 86400000;
}

function eligible(record) {
  return publicRecord(record) && !record.scheduled && !record.hidden && record.approved !== false &&
    !record.placeholder && !record.default && !record.broken &&
    !/scheduled|unpublished|archived|pending|rejected/i.test([record.status, record.publicationStatus, record.visibility].join(' '));
}

// Mix the complete eligible list in a stable order independent of catalog sort.
// The moving window visits every profile equally and never repeats yesterday's
// set when a fourth profile is available. Remaining entries back up failed images.
function rank(slug) {
  let hash = 2166136261;
  for (const character of slug) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function dailyDrugProfiles(date = new Date(), catalog = coreDrugs, covers = profileCovers) {
  const pool = [], seen = new Set(), pictures = new Set();
  for (const drug of catalog) {
    const {slug, generic} = drug;
    if (!eligible(drug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug) || !Object.hasOwn(covers, slug)) continue;
    const art = covers[slug];
    if (!eligible(art) || typeof art.src !== 'string' || pictures.has(art.src) ||
        !/^(?:\/learn\/|https:\/\/d2jscton1nmbq9\.cloudfront\.net\/drug-library\/cover-art\/).+\.(?:avif|webp|png|jpe?g)$/i.test(art.src) ||
        /default|placeholder|fallback|drug-library-lineup|preview|draft|missing|no-image/i.test(art.src)) continue;
    const label = drug.name || generic;
    if (!label) continue;
    seen.add(slug);
    pictures.add(art.src);
    pool.push({slug, name:label[0].toUpperCase()+label.slice(1),
      cover:art.src, coverAlt:art.alt || '', artworkNote:art.artworkNote || '',
      category:art.category || drug.category, description:art.description || drug.therapeuticClass});
  }
  if (pool.length < 2) return pool;
  pool.sort((a,b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
  const step = pool.length > 3 && pool.length % 3 ? 3 : 1;
  const start = (dayNumber(date) * step) % pool.length;
  return pool.slice(start).concat(pool.slice(0, start));
}

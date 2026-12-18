import {publicRecord} from './site-search/engine.mjs';

const chicagoDay = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Chicago', year:'numeric', month:'2-digit', day:'2-digit'});
const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
const excludedStatus = /\b(?:hidden|retired|archived|withdrawn|scheduled|embargoed)\b/i;

export function listedResearch(items, now = new Date()) {
  const today = chicagoDay.format(now);
  const seen = new Set();
  return items.flatMap(item => {
    if (!publicRecord(item) || item.hidden || item.retired || item.archived || item.listed === false ||
        excludedStatus.test([item.publicationStatus, item.visibility, item.status].join(' ')) ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || !item.title) return [];
    // A date-only release belongs to the Chicago calendar day. Explicit timestamps
    // are authoritative for both the release gate and sorting.
    const release = item.publishedAt ?? item.dateISO;
    const dated = dateOnly.test(release);
    const timestamp = Date.parse(release);
    if (!Number.isFinite(timestamp) || (dated ? release > today : timestamp > now.getTime())) return [];
    const day = dated ? release : chicagoDay.format(timestamp);
    return [{item, day, timestamp:dated ? -Infinity : timestamp}];
  }).sort((a,b) => b.day.localeCompare(a.day) || b.timestamp - a.timestamp || a.item.slug.localeCompare(b.item.slug, 'en'))
    .filter(({item}) => !seen.has(item.slug) && seen.add(item.slug))
    .map(({item}) => item);
}

export function latestPublicResearch(items, now) {
  return listedResearch(items, now).slice(0, 3);
}

export function homeResearchSlides(items, artwork, now) {
  return latestPublicResearch(items, now).map(article => {
    const {slug, title, abstract, area, type, pdfUrl, homeHero = {}} = article;
    const art = artwork[slug] ?? {};
    const poster = art.homePoster ?? art.coverPoster ?? art.src;
    const film = homeHero.film ?? art.coverFilm ?? art.previewFilm ?? art.film ?? art.video;
    return {
      id:slug,
      title:homeHero.title ?? title,
      eyebrow:homeHero.eyebrow ?? [area, type === 'Releases' ? 'Release' : type === 'Publications' ? 'Publication' : type].filter(Boolean).join(' · '),
      summary:homeHero.summary ?? abstract ?? '',
      primary:{href:'/research/'+slug, label:homeHero.label ?? (type === 'Releases' ? 'Read the release' : type === 'Essays' ? 'Read the essay' : 'Read the research')},
      secondary:homeHero.secondary ?? (pdfUrl ? {href:pdfUrl, label:'View the paper'} : null),
      cover:poster ? {poster,film,optimized:Boolean(art.homePoster),alt:art.alt ?? '',contain:Boolean(art.coverContain ?? art.contain ?? art.mark)} : null,
    };
  });
}

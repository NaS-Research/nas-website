import {publicationArtwork} from '../../data/publicationArtwork.js';
import {listedResearch} from '../latestPublicResearch.mjs';

export function researchHighlightCards(items, now) {
  return listedResearch(items, now).map(({slug, title, abstract, area, type, dateISO}) => {
    const art = publicationArtwork[slug];
    const film = art?.coverFilm ?? art?.previewFilm ?? art?.film ?? art?.video;
    return {
      path: '/research/' + slug, title, description: abstract, label: area || type, dateISO,
      ...(film && {film,cover:art.coverPoster ?? art.src,contain:Boolean(art.coverContain ?? art.contain)}),
    };
  }).sort((a, b) => (b.dateISO || '').localeCompare(a.dateISO || '') || a.title.localeCompare(b.title));
}

export function nextResearchHighlights(cards, previousLastPath) {
  if (cards.length < 3) return cards;
  const start = (cards.findIndex(card => card.path === previousLastPath) + 1) % cards.length;
  return [cards[start], cards[(start + 1) % cards.length]];
}

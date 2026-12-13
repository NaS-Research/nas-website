import {publicRecord, safeSearchHref} from '../site-search/engine.mjs';

export function researchHighlightCards(items) {
  return items.filter(item => publicRecord(item) && item.title && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug))
    .map(({slug, title, abstract, area, type, dateISO}) => ({
      path: '/research/' + slug, title, description: abstract, label: area || type, dateISO,
    }))
    .filter(item => safeSearchHref(item.path))
    .sort((a, b) => (b.dateISO || '').localeCompare(a.dateISO || '') || a.title.localeCompare(b.title));
}

export function nextResearchHighlights(cards, previousLastPath) {
  if (cards.length < 3) return cards;
  const start = (cards.findIndex(card => card.path === previousLastPath) + 1) % cards.length;
  return [cards[start], cards[(start + 1) % cards.length]];
}

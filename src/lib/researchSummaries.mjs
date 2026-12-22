import {instituteSquareCovers, instituteSquareFilms, publicationArtwork} from "../data/publicationArtwork.js";

// Only send fields used by ResearchLibrary across the server/client boundary.
export function researchSummaries(items) {
  return items.map(({ slug, title, abstract, area, scientificArea, type, date, dateISO }) => ({
    slug, title, abstract, area, scientificArea, type, date, dateISO,
  }));
}

export function researchReadingIndex(items, projects) {
  return Object.fromEntries([
    ...items.map(({slug, title, area, type}) => [
      `/research/${slug}`,
      {title, area, category: type, cover: instituteSquareCovers[slug] ?? publicationArtwork[slug]?.src, film: instituteSquareFilms[slug]},
    ]),
    ...projects.map(({slug, title, area, image, publicationUrl}) => [
      `/research/projects/${slug}`,
      {title, area, category: "Research projects", cover: instituteSquareCovers[publicationUrl?.split('/').at(-1)] ?? image},
    ]),
  ]);
}

import { scientificResearchAreas } from "../data/scientificResearchAreas.mjs";
import { listedResearch } from "./latestPublicResearch.mjs";
import { scientificAreaForArticle } from "../data/researchTaxonomy.mjs";

export function researchArticlesByScientificArea(items, now) {
  const byArea = new Map(scientificResearchAreas.map(({ name }) => [name, []]));
  for (const article of listedResearch(items, now)) {
    byArea.get(scientificAreaForArticle(article))?.push(article);
  }
  return byArea;
}

import { scientificResearchAreas } from "../data/scientificResearchAreas.mjs";
import { listedResearch } from "./latestPublicResearch.mjs";

export function researchArticlesByScientificArea(items, now) {
  const byArea = new Map(scientificResearchAreas.map(({ name }) => [name, []]));
  const legacyNames = new Map(scientificResearchAreas
    .filter(({ catalogArea }) => catalogArea)
    .map(({ catalogArea, name }) => [catalogArea, name]));
  for (const article of listedResearch(items, now)) {
    byArea.get(legacyNames.get(article.area) ?? article.area)?.push(article);
  }
  return byArea;
}

import { scientificResearchAreas } from "../data/scientificResearchAreas.mjs";
import { listedResearch } from "./latestPublicResearch.mjs";
import { researchAreaGroup } from "../data/researchTaxonomy.mjs";

export function researchArticlesByScientificArea(items, now) {
  const byArea = new Map(scientificResearchAreas.map(({ name }) => [name, []]));
  const sectionByGroup = new Map(scientificResearchAreas.map(({ name }) => [researchAreaGroup(name), name]));
  for (const article of listedResearch(items, now)) {
    byArea.get(sectionByGroup.get(researchAreaGroup(article.area)))?.push(article);
  }
  return byArea;
}

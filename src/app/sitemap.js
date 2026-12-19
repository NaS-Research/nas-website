import { researchItems } from "@/data/researchLibrary";
import { researchProjects } from "@/data/researchProjects";
import { listedResearch } from "@/lib/latestPublicResearch.mjs";
import { publicRecord } from "@/lib/site-search/engine.mjs";
import { PUBLIC_STUDIO_PATH, publicStudioSearchRecords } from "@/lib/anatomy-studio/public-model-discovery.mjs";

// Evaluate the same publication clock as the homepage, even between builds.
export const dynamic = "force-dynamic";

const origin = "https://nasresearch.bio";
const page = (path, date) => {
  const timestamp = Date.parse(date);
  return {
    url: new URL(path, origin).href,
    ...(Number.isFinite(timestamp) && timestamp <= Date.now() ? { lastModified: new Date(timestamp) } : {}),
  };
};

export default function sitemap() {
  // The human directory also links to member tools and noindex guest previews.
  // Only canonical pages accessible to anonymous crawlers belong here.
  const paths = [
    "/", "/research", "/research/areas", "/institute", PUBLIC_STUDIO_PATH,
    "/products", "/products/3d-models-and-assets", "/products/milky-way", "/about", "/support", "/sitemap",
    "/legal/privacy", "/legal/terms",
  ];
  const entries = [
    ...paths.map(path => page(path)),
    ...researchProjects.filter(publicRecord).map(project =>
      page("/research/projects/" + project.slug, project.updatedDateISO)),
    ...listedResearch(researchItems).map(item =>
      page("/research/" + item.slug, item.updatedDateISO || item.publishedAt || item.dateISO)),
    ...publicStudioSearchRecords.map(model => page(model.href)),
  ];
  return [...new Map(entries.map(entry => [entry.url, entry])).values()];
}

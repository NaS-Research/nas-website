import { researchSummaries } from "@/lib/researchSummaries.mjs";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import Link from "next/link";
import Footer from "@/components/Footer";
import ResearchLibrary from "@/components/research/ResearchLibrary";
import { researchItems } from "@/data/researchLibrary";
import { availableResearchTypes } from "@/data/researchTaxonomy.mjs";
import { listedResearch } from "@/lib/latestPublicResearch.mjs";

export const metadata = completePageMetadata({
  alternates: { canonical: "/research" },
  title: "Research Library | NaS Research",
  description: "Browse research reports, white papers, research notes, releases, and essays from NaS Research.",
});

export default async function ResearchPage({ searchParams }) {
  const filters = await searchParams;
  const articles = listedResearch(researchItems);
  return (
    <div className="nas-page research-index-page">
      <header className="research-index-header research-index-header--minimal">
        <div className="nas-shell research-heading-row"><h1>Research</h1></div>
      </header>

      <div data-page-main className="nas-shell research-index-main">
        <section className="research-areas-intro" aria-labelledby="research-areas-intro-title">
          <div>
            <h2 id="research-areas-intro-title">Research areas</h2>
            <p>Explore the eight fields guiding our long-term research.</p>
          </div>
          <Link href="/research/areas">Explore all research areas</Link>
        </section>
        <ResearchLibrary items={researchSummaries(articles)} types={availableResearchTypes(articles)} initialArea={typeof filters.area === "string" ? filters.area : "All areas"} initialType={typeof filters.type === "string" ? filters.type : "All"} />
      </div>
      <Footer />
    </div>
  );
}

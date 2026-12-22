import Footer from "@/components/Footer";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import { researchItems } from "@/data/researchLibrary";
import { researchProjects } from "@/data/researchProjects";
import { pharmacyLessons } from "@/data/pharmacyLearning";
import { coreDrugs } from "@/data/drugLibrary";
import { listedResearch } from "@/lib/latestPublicResearch.mjs";
import { publicLearningModules } from "@/lib/publicLearningModules.mjs";
import { PUBLIC_STUDIO_PATH, publicStudioSearchRecords } from "@/lib/anatomy-studio/public-model-discovery.mjs";
import { publicRecord } from "@/lib/site-search/engine.mjs";
import { conditions, conditionHref, libraryPath } from "../institute/conditions-library/catalog.mjs";
import { findClinicalExamples, directoryHref, directoryPath } from "../institute/clinical-signs/public-study/directory.mjs";
import Directory from "./Directory";
import "./directory.css";

export const dynamic = "force-dynamic";
export const metadata = completePageMetadata({
  title: "Sitemap | NaS Research",
  description: "Find research, learning modules, 3D models, medications, clinical signs, products and information about NaS.",
  alternates: { canonical: "/sitemap" },
});

const link = (label, href, keywords = "") => ({ label, href, keywords });
const byName = (a, b) => a.label.localeCompare(b.label, "en");
const medications = coreDrugs.filter(publicRecord).map(drug => link(
  drug.generic[0].toUpperCase() + drug.generic.slice(1), "/institute/drug-library/" + drug.slug,
  [drug.brand, drug.className, drug.therapeuticClass].filter(Boolean).join(" ")
)).sort(byName);

export default function SitemapPage() {
  const sections = [
    {
      title: "Research",
      links: [link("Research library", "/research"), link("Research areas", "/research/areas")],
      groups: [
        { title: "Articles and publications", links: listedResearch(researchItems).map(item =>
          link(item.title, "/research/" + item.slug, [item.type, item.area].join(" "))) },
        { title: "Research projects", links: researchProjects.filter(publicRecord).map(project =>
          link(project.id + " · " + project.shortTitle, "/research/projects/" + project.slug, project.title)) },
      ],
    },
    {
      title: "Institute",
      links: [
        link("NaS Institute", "/institute"), link("Learning Library", "/institute/library"),
        link("3D Studio", PUBLIC_STUDIO_PATH), link("Drug Library", "/institute/drug-library"),
        link("Clinical Signs", directoryPath), link("Conditions Library", libraryPath),
        link("Learning resources", "/institute/resources"), link("Knowledge Review", "/institute/pharmacy/review"),
        link("Watch", "/institute/watch", "YouTube films videos"),
      ],
      groups: [
        { title: "Learning modules", links: publicLearningModules.map(m => link(m.title, m.href)).sort(byName) },
        { title: "3D models", links: publicStudioSearchRecords.map(m => link(m.title, m.href, m.keywords.join(" "))).sort(byName) },
        { title: "Clinical signs and conditions", links: [
          ...findClinicalExamples("", {}).map(c => link(c.title, directoryHref({}, c.id), c.aliases.join(" "))),
          ...conditions.map(c => link(c.name, conditionHref(c.slug), c.aliases.join(" "))),
        ].sort(byName) },
        { title: "Pharmacy lessons", links: pharmacyLessons.filter(publicRecord).map(l =>
          link(l.title, "/institute/pharmacy/" + l.slug, l.collection)) },
        { title: "Medications", links: medications, alphabetical: true },
      ],
    },
    { title: "Products", links: [link("Products overview", "/products"), link("3D Collections", "/products/3d-collections"), link("The Milky Way Collection", "/products/milky-way"), link("NaS Denials", "/products#denials")] },
    { title: "About NaS", links: [link("Home", "/"), link("Our purpose", "/about", "about"), link("Work with NaS", "/support", "support")] },
    { title: "Legal", links: [link("Privacy Policy", "/legal/privacy"), link("Terms of Use", "/legal/terms")] },
  ];
  return <div className="nas-page">
    <Directory sections={sections} />
    <Footer />
  </div>;
}

import InstituteLibraryAccountLink from "@/components/learn/InstituteLibraryAccountLink";
import { authReady } from "@/lib/auth/config.mjs";
import Footer from "@/components/Footer";
import LearningCatalog from "@/components/learn/LearningCatalog";
import { pharmacyLessons } from "@/data/pharmacyLearning";
import learningCatalogMetadata from "@/data/learningCatalogMetadata.json";
import { pharmacyCumulativeReview } from "@/data/pharmacyCumulativeReview";
import { entry as respiratoryEntry } from "../respiratory/catalog.mjs";
import RespiratoryReturn from "../respiratory/RespiratoryReturn";
import "./library.css";

export const metadata = {
  title: "Learning Library | NaS Institute",
  description: "Explore modules and study guides across mechanisms, living systems, medicines, and care.",
  alternates: { canonical: "/learn/library" },
    openGraph: { url: "/learn/library", siteName: "NaS Research", type: "website", images: [{ url: "/nas-logo-share-v1.png", width: 1200, height: 630, alt: "NaS Research" }] },
};

export default function LearningLibraryPage() {
  const entries = [
    respiratoryEntry,
    {
      title: "Pharmacy Knowledge Review", description: "Bring mechanisms, monitoring, counseling, calculations, and clinical cases together in a 30-question review.",
      subject: "Across pharmacy", topics: ["Pharmacy", "Clinical reasoning", "Calculations", "Cumulative review"],
      type: "Knowledge review", detail: `${pharmacyCumulativeReview.length} questions · 10 per attempt`, href: "/learn/pharmacy/review",
    },
    ...pharmacyLessons.map(lesson => ({
      title: lesson.title, description: lesson.description, subject: lesson.collection,
      topics: [], type: "Study guide", detail: lesson.readTime,
      href: `/learn/pharmacy/${lesson.slug}`,
    })),
  ].map(entry => ({ ...entry, updatedAt: entry.updatedAt ?? learningCatalogMetadata[entry.href]?.updatedAt, createdAt: entry.createdAt ?? learningCatalogMetadata[entry.href]?.createdAt }));
  return <div className="nas-page learning-catalog-page">
    <header className="learning-index-hero"><div className="nas-shell">
      <div className="learning-index-hero__inner"><div><p className="nas-kicker">Learning Library</p><h1>NaS Institute</h1></div>
        <div className="learning-index-hero__intro">
          <p>Explore lessons and study guides across the life sciences.</p>
          <InstituteLibraryAccountLink authEnabled={authReady()} />
        </div>
      </div>
    </div></header>
    <div className="nas-shell">
      <RespiratoryReturn/>
      <LearningCatalog entries={entries} />
    </div>
    <Footer />
  </div>;
}

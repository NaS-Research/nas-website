import LearningShelf from "@/components/learn/LearningShelf";
import Footer from "@/components/Footer";
import LearningCatalog from "@/components/learn/LearningCatalog";
import { publicLearningModules } from "@/lib/publicLearningModules.mjs";
import "./library.css";

export const metadata = {
  title: "Learning Library | NaS Institute",
  description: "Explore public learning modules from NaS Institute.",
  alternates: { canonical: "/institute/library" },
  openGraph: { url: "/institute/library", siteName: "NaS Research", type: "website", images: [{ url: "/nas-logo-share-v1.png", width: 1200, height: 630, alt: "NaS Research" }] },
};

export default function LearningLibraryPage() {
  return <div className="nas-page learning-catalog-page">
    <header className="learning-index-hero">
      <div className="nas-shell">
        <p className="nas-kicker">NaS Institute</p>
        <h1>Learning Library</h1>
      </div>
    </header>
    <div className="nas-shell">
      <LearningShelf entries={publicLearningModules}/>
      <LearningCatalog entries={publicLearningModules} syncUrl />
    </div>
    <Footer />
  </div>;
}

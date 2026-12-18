import Footer from "@/components/Footer";
import LearningCatalog from "@/components/learn/LearningCatalog";
import { publicLearningModules } from "@/lib/publicLearningModules.mjs";
import RespiratoryReturn from "../respiratory/RespiratoryReturn";
import AlbuterolReturn from "../albuterol/AlbuterolReturn";
import SalivaReturn from "../saliva/SalivaReturn";
import SaturnReturn from "../saturn-rings/SaturnReturn";
import ReflexReturn from "../withdrawal-reflex/ReflexReturn";
import LipidReturn from "../lipoproteins/LipidReturn";
import "./library.css";

export const metadata = {
  title: "Learning Library | NaS Institute",
  description: "Explore public learning modules from NaS Institute.",
  alternates: { canonical: "/learn/library" },
  openGraph: { url: "/learn/library", siteName: "NaS Research", type: "website", images: [{ url: "/nas-logo-share-v1.png", width: 1200, height: 630, alt: "NaS Research" }] },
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
      <h2 className="sr-only">Browse modules</h2>
      <LearningCatalog entries={publicLearningModules} syncUrl />
      <RespiratoryReturn/>
      <AlbuterolReturn/>
      <SalivaReturn/>
      <SaturnReturn/>
      <LipidReturn/>
      <ReflexReturn/>
    </div>
    <Footer />
  </div>;
}

import InstituteLibraryAccountLink from "@/components/learn/InstituteLibraryAccountLink";
import { authReady } from "@/lib/auth/config.mjs";
import Footer from "@/components/Footer";
import LearningCatalog from "@/components/learn/LearningCatalog";
import { publicLearningModules } from "@/lib/publicLearningModules.mjs";
import RespiratoryReturn from "../respiratory/RespiratoryReturn";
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
      <div className="nas-shell learning-index-hero__inner">
        <div>
          <p className="nas-kicker">NaS Institute</p>
          <h1>Learning Library</h1>
        </div>
        <InstituteLibraryAccountLink authEnabled={authReady()} />
      </div>
    </header>
    <div className="nas-shell">
      <LearningCatalog entries={publicLearningModules} />
      <RespiratoryReturn/>
    </div>
    <Footer />
  </div>;
}

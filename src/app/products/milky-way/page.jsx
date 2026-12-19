import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import SearchBreadcrumbs from "@/components/SearchBreadcrumbs";
import Link from "next/link";
import Footer from "@/components/Footer";
import { collectionModels, galaxyPoster } from "../collectionModels";
import { Packs } from "../Packs";
import Gallery from "./Gallery";
import "../products.css";
import "../collection.css";
import "./gallery.css";

export const metadata = completePageMetadata({
  alternates: { canonical: "/products/milky-way" },
  openGraph: { images: [{ url: collectionModels.find(model => model.id === "milky-way")?.image || "/nas-logo-share-v1.png", alt: "The Milky Way in NaS 3D Studio" }] },
  title: "The Milky Way Collection | NaS Products",
  description: "Explore the Sun, planets, moons and small bodies of our solar system, the Milky Way and Sagittarius A* in NaS 3D Studio.",
});

export default function MilkyWayCollection() {
  const galaxy = collectionModels.find(item => item.id === "milky-way");
  return <div className="nas-page products-page mw-page">
    <SearchBreadcrumbs trail={[["Products", "/products"], ["3D Models & Assets", "/products/3d-models-and-assets"], ["The Milky Way Collection", "/products/milky-way"]]} />
    <div className="nas-shell">
      <header className="mw-hero">
        <div>
          <nav className="products-label" aria-label="Breadcrumb">
            <Link href="/products">Products</Link> / <Link href="/products/3d-models-and-assets">3D Models &amp; Assets</Link>
          </nav>
          <h1>The Milky Way<br />Collection</h1>
          <p>Explore {collectionModels.length} interactive models, from the planets and moons of our solar system to the black hole at the center of our galaxy.</p>
        </div>
        {galaxy && <Link prefetch={false} href={galaxy.href} aria-label="Open the Milky Way in 3D Studio">
          <img src={galaxyPoster} alt="" fetchPriority="high" />
        </Link>}
      </header>
      <Gallery models={collectionModels} />
      <p className="mw-note">Select a model to open it in 3D Studio. Objects are shown at different scales. The galaxy and active comet are illustrations.</p>
      <section className="mw-packs" aria-labelledby="packs-title">
        <h2 id="packs-title">Collection packs</h2>
        <p>We’re preparing two downloadable packs. The final selection of models and files will be listed here before purchase.</p>
        <Packs />
      </section>
    </div>
    <Footer />
  </div>;
}

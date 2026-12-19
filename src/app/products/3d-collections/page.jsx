import Link from "next/link";
import Footer from "@/components/Footer";
import SearchBreadcrumbs from "@/components/SearchBreadcrumbs";
import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import AssetCollection from "../AssetCollection";
import "../products.css";

const path = "/products/3d-collections";
export const metadata = completePageMetadata({
  title: "3D Collections | NaS Products",
  description: "Explore the Milky Way Collection in NaS 3D Studio. View the galaxy from different angles and open individual models of planets, moons and more.",
  alternates: { canonical: path },
  openGraph: { images: [{ url: "/research/the-milky-way-collection/milky-way.webp", alt: "The spiral arms of the Milky Way" }] },
});

export default function CollectionsPage() {
  return <div className="nas-page products-page assets-page">
    <SearchBreadcrumbs trail={[["Products", "/products"], ["3D Collections", path]]} />
    <header className="products-opening nas-shell">
      <Link className="products-label" href="/products">Products</Link>
      <h1>3D Collections</h1>
    </header>
    <AssetCollection />
    <Footer />
  </div>;
}

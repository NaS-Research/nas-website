import Link from "next/link";
import { PUBLIC_STUDIO_MODELS } from "@/lib/anatomy-studio/public-registry.mjs";
import { deliveryBlock } from "@/lib/anatomy-studio/registry.mjs";
import GalaxyPreview from "./GalaxyPreview";
import "./collection.css";

import { collectionModels, highlights } from "./collectionModels";

export default function AssetCollection() {
  const model = PUBLIC_STUDIO_MODELS.find(item => item.id === "milky-way");
  if (!model || model.deliveryScope !== "nas-public-website" || deliveryBlock(model)) return null;
  const {id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256, bytes, byteBudget} = model;
  const asset = {id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256, bytes, byteBudget,
    rights: {publicWebsiteUseAuthorized: model.rights.publicWebsiteUseAuthorized},
    viewProfile: {volumetricGalaxy: model.viewProfile.volumetricGalaxy}};

  return <section id="assets" className="collection" aria-labelledby="collection-title">
    <div className="nas-shell">
      <header>
        <div>
          <p className="products-label">Astronomy · {collectionModels.length} interactive models</p>
          <h2 id="collection-title"><Link href="/products/milky-way">The Milky Way<br />Collection</Link></h2>
        </div>
        <div className="collection-intro">
          <p>See the Milky Way from above or turn it on its side. Explore all eight planets, nine moons and the smaller bodies that orbit our Sun.</p>
          <Link href="/products/milky-way" className="products-text-link">Explore the collection <span aria-hidden="true">→</span></Link>
        </div>
      </header>
      <GalaxyPreview asset={asset} poster={model.thumbnailURL}/>
      <div className="collection-note">
        <p>We observe the Milky Way from inside its disk. These outside views are illustrations informed by surveys. The stars and dust are placed schematically.</p>
        <Link prefetch={false} className="products-text-link" href="/institute/3d-studio?model=milky-way">Explore in 3D Studio</Link>
      </div>
      <ul className="mw-strip" aria-label="Featured models">
        {highlights.map(({ id, title, href, image }) => <li key={id}>
          <Link prefetch={false} href={href}>
            <img alt="" loading="lazy" src={image} width="240" height="180" />{title}
          </Link>
        </li>)}
      </ul>
      <div className="mw-action">
        <Link href="/products/milky-way" className="products-button">View all {collectionModels.length} models</Link>
      </div>
    </div>
  </section>;
}

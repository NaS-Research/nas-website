import Link from "next/link";
import { PUBLIC_STUDIO_MODELS } from "@/lib/anatomy-studio/public-registry.mjs";
import { deliveryBlock } from "@/lib/anatomy-studio/registry.mjs";
import GalaxyPreview from "./GalaxyPreview";
import "./collection.css";

const packs = [
  { id: "visual", title: "Visual Pack", description: "Finished stills and looping 4K video for slides, lectures and film. Cut between the spiral arms and the thin profile of the disk." },
  { id: "3d", title: "3D Pack", description: "A lightweight 3D version of the same galaxy. Set your own camera angle and frame the central bulge or the dust lanes for your scene." },
];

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
          <p className="products-label">3D models and assets</p>
          <h2 id="collection-title">The Milky Way<br />Collection</h2>
        </div>
        <p>Show how a spiral galaxy becomes a ribbon of light when viewed from the side. Use the same model across a lesson, a film or an interactive scene.</p>
      </header>
      <GalaxyPreview asset={asset} poster={model.thumbnailURL}/>
      <div className="collection-note">
        <p>We observe the Milky Way from inside its disk. These outside views are illustrations informed by surveys. The stars and dust are placed schematically.</p>
        <Link prefetch={false} className="products-text-link" href="/institute/3d-studio?model=milky-way">Explore in 3D Studio</Link>
      </div>
      <div className="collection-packs">
        {packs.map(pack => <article key={pack.id}>
          <div><h3>{pack.title}</h3><span>In preparation</span></div>
          <p>{pack.description}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

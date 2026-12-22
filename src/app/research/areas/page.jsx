import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import Link from "next/link";
import Footer from "@/components/Footer";
import "./areas.css";
import { researchItems } from "@/data/researchLibrary";
import { scientificResearchAreas } from "@/data/scientificResearchAreas.mjs";
import { researchArticlesByScientificArea } from "@/lib/researchArticlesByScientificArea.mjs";
const description = "Explore NaS research in oncology and genomics, and the scientific interests guiding our longer-term direction.";
export const metadata = completePageMetadata({title:"Research Areas | NaS Research",description,alternates:{canonical:"/research/areas"},openGraph:{title:"Research areas | NaS Research",description,url:"/research/areas"}});
export const revalidate = 300;

export default function ResearchAreasPage() {
 const articlesByArea = researchArticlesByScientificArea(researchItems);
 return <div className="nas-page areas-page">
 <header className="nas-shell areas-opening"><Link className="areas-back" href="/research">← Research</Link><h1 id="research-areas-title">Research areas</h1><p>The fields guiding our research<br />and long-term direction.</p></header>
 <section className="nas-shell areas-current" aria-labelledby="research-areas-title">
  {scientificResearchAreas.map(area=><article className="areas-feature" key={area.name}>
   <div className="areas-name"><h2>{area.name}</h2></div>
   <div><p className="areas-description">{area.description}</p>
    {articlesByArea.get(area.name).length > 0 && (
     <Link
      className="areas-study"
      href={`/research?area=${encodeURIComponent(area.catalogArea ?? area.name)}`}
      aria-label={`Explore research in ${area.name}`}
     >
      Explore research
     </Link>
    )}
   </div>
  </article>)}
  <div className="areas-outlook"><Link className="areas-vision" href="/about#vision">Explore the wider NaS vision ↗</Link></div>
 </section>
 <Footer />
 </div>}

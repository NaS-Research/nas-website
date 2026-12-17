import Link from "next/link";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import Footer from "@/components/Footer";
import ArticleToolbar, {ArticleByline} from "@/components/research/ArticleToolbar";
import PublicationContents from "@/components/research/PublicationContents";
import MobileContents from "@/components/research/MobileContents";
import RelatedResearch from "@/components/research/RelatedResearch";
import {getRelatedResearch} from "@/lib/relatedResearch.mjs";
import {researchItems} from "@/data/researchLibrary";
import ArticleAudioPlayer from "@/components/research/anatomy-release-preview/ArticleAudioPlayer";
import ArticleStickyRow from "./article-sticky-row";
import {HeroGallery} from "./model-studies";
import {HERO_STUDIES} from "./hero-selection";
import {MILKY_WAY_EDGE_HREF,MILKY_WAY_EDGE_POSTER} from "@/lib/anatomy-studio/milky-way-views.mjs";
import {PUBLIC_STUDIO_MODELS} from "@/lib/anatomy-studio/public-registry.mjs";
import {ArticleGalaxyProvider,ArticleGalaxyView} from "./galaxy-views";
import SagittariusArticleView from "./sagittarius-article-view";
import SaturnArticleView from "./saturn-article-view";
import LivePlanetDeck from "./live-planet-deck";
import ArticleCometViews from "./article-comet-views";
import {editorial, galacticDistance, studies} from "./editorial";
import {articleCometFilm, articleHeroDelivery, articleNarration, articlePdf, articleCoverPoster} from "./article-delivery";
import UnlistedArticleBookmark from "./article-bookmark";
import "../[slug]/publication-refinements.css";
import "@/components/research/publication-navigation.css";
import "@/components/research/studio-announcement/studio-announcement.css";
import "./release.css";

const slug = "the-milky-way-collection";
const articlePath = "/research/" + slug;
const canonical = "https://nasresearch.bio" + articlePath;
const publishedDate = "2026-12-21";
const item = {
  slug, title: editorial.title, abstract: editorial.abstract, authors: ["NaS Research"], type: "Releases",
  publicationStatus: "published", visibility: "unlisted", dateISO: publishedDate, area: "Scientific Infrastructure",
  introParagraphs: editorial.opening, sections: [...editorial.sections, {title:"", paragraphs:[`About ${galacticDistance.number} ${galacticDistance.unit}`,galacticDistance.text]}],
};
const displayDate = new Intl.DateTimeFormat("en-US", {year:"numeric",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(publishedDate+"T00:00:00Z"));
const image = "https://nasresearch.bio" + articleCoverPoster;
export const metadata = {
  title: editorial.title + " | NaS Research", description: editorial.abstract,
  authors: [{name:"NaS Research"}], alternates:{canonical},
  robots:{index:false,follow:false,nocache:true,googleBot:{index:false,follow:false}},
  openGraph:{type:"article",url:canonical,title:editorial.title,description:editorial.abstract,images:[{url:image,width:1920,height:1080,alt:"The Milky Way’s bright central bar and spiral arms against black"}]},
  twitter:{card:"summary_large_image",title:editorial.title,description:editorial.abstract,images:[image]},
};

function Prose({children}) {
  return <ReactMarkdown>{children}</ReactMarkdown>;
}

function Figure({id, hero = false, galaxyPose}) {
  const study = id === "milky-way-edge" ? {src:MILKY_WAY_EDGE_POSTER, width:1310, height:860, alt:"The NaS Milky Way model edge-on, with a narrow blue disk crossing a bright central bulge",caption:"The same survey-informed NaS reconstruction seen edge-on."} : studies.find(s => s.id === id);
  const sizes="(max-width:650px) 100vw, (max-width:1360px) 94vw, 1280px";
  return <figure className={hero ? "mw-figure mw-figure--hero" : "mw-figure"} data-article-model={id==="milky-way-edge" ? "milky-way" : id}>
    {galaxyPose==="sagittarius" ? <SagittariusArticleView study={study} sizes={sizes} subject={galaxyPose}/>:
      galaxyPose==="saturn"||galaxyPose==="charon" ? <SaturnArticleView study={study} sizes={sizes} subject={galaxyPose}/>:
      galaxyPose ? <ArticleGalaxyView study={study} pose={galaxyPose} sizes={sizes}/>:
      <Image src={study.src} alt={study.alt} width={study.width} height={study.height} priority={hero} sizes={sizes}/>}
    <figcaption>{galaxyPose==="oblique"
      ? "Seen from above, the Milky Way’s spiral arms wind around a bright central bar in this model based on astronomical surveys."
      : study.caption}</figcaption>
  </figure>;
}

const galacticCenter = editorial.sections[2];
const articleSections = [galacticCenter, ...editorial.sections.filter(section => section.id !== galacticCenter.id)];

const relatedIds = ["introducing-nas-3d-studio", "building-the-next-stage-of-nas-computing", "introducing-anatomy-studio"];
const articleSources = [
  ["The Solar System", "NASA", "https://science.nasa.gov/solar-system/solar-system-facts/"],
  ["Galactic Center mosaic", "NASA Roman Space Telescope", "https://science.nasa.gov/asset/roman/galactic-center/"],
  ["First Sagittarius A* results: The shadow of the supermassive black hole", "Event Horizon Telescope Collaboration", "https://eventhorizontelescope.org/publications/first-sagittarius-event-horizon-telescope-results-i-shadow-supermassive-black-hole"],
  ["Blue Marble: Next Generation", "NASA Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/"],
  ["Black Marble night lights", "NASA Earth Observatory", "https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/"],
  ["ETOPO 2022 global relief", "NOAA NCEI", "https://www.ncei.noaa.gov/products/etopo-global-relief-model"],
  ["Jupiter facts", "NASA", "https://science.nasa.gov/jupiter/jupiter-facts/"],
  ["Uranus facts", "NASA", "https://science.nasa.gov/uranus/facts/"],
  ["Cassini ring science", "NASA Cassini", "https://science.nasa.gov/mission/cassini/science/rings/"],
  ["Enceladus overview", "NASA", "https://science.nasa.gov/saturn/moons/enceladus/"],
  ["Charon in enhanced color", "NASA New Horizons", "https://science.nasa.gov/photojournal/charon-in-enhanced-color/"],
  ["Comet facts", "NASA", "https://science.nasa.gov/solar-system/comets/facts/"],
];
const catalogGroups = [
  ["Star and planets", ["Star", "Planet"]],
  ["Moons", ["Natural satellite"]],
  ["Dwarf planets and small bodies", ["Dwarf planet", "Asteroid", "Comet"]],
  ["The galaxy and its center", ["Galaxy", "Black hole"]],
].map(([label, types]) => ({
  label,
  models: PUBLIC_STUDIO_MODELS.filter(model => model.taxonomy?.collection === "astronomy"
    && types.includes(model.taxonomy?.subcollection)),
}));

export default async function MilkyWayCollection() {
  const eligibleRelated = getRelatedResearch(item, researchItems.filter(candidate => relatedIds.includes(candidate.slug)), relatedIds.length);
  const related = relatedIds.map(id => eligibleRelated.find(candidate => candidate.slug === id)).filter(Boolean);
  const hero=HERO_STUDIES.map(study=>({...study,motion:articleHeroDelivery[study.id]}));
  return <div className="nas-page publication-page publication-page--dark mw-release" data-article-slug={slug}>
    <header className="publication-hero mw-opening mw-opening--reference">
      <div className="nas-shell publication-hero__inner">
        <div className="mw-editorial-meta">
          <time className="mw-editorial-date" dateTime={publishedDate}>{displayDate}</time>
          <Link href="/research?type=Releases" prefetch={false}>{item.type}</Link>
        </div>
        <h1>{item.title}</h1>
        <p className="publication-abstract">{item.abstract}</p>
        <ArticleByline item={item}/>
      </div>
    </header>
    <HeroGallery items={hero} />
    <MobileContents sections={articleSections} hasSources hasCitation={false} summaryLabel="Introduction" />
    <div className="nas-shell publication-layout">
      <PublicationContents sections={articleSections} hasSources summaryLabel="Introduction" />
      <article className="mw-body publication-body">
        <ArticleStickyRow title={item.title}><ArticleToolbar item={item} reviewedPdfUrl={articlePdf ?? undefined}/></ArticleStickyRow>
        {articleNarration&&<div className="mw-narration-pane">
          <ArticleAudioPlayer src={articleNarration} title={item.title}
            cover="/research/the-milky-way-collection/milky-way.webp" hideInlineShare allowDockClose/>
        </div>}
        <div className="mw-heritage">
          <Link href="/research" className="publication-back">← Research library</Link>
        </div>
        <ArticleGalaxyProvider>
      <section className="mw-reading" aria-label="Introduction" id="summary" data-article-reading-surface tabIndex={-1}>
        {editorial.opening.map(paragraph => <Prose key={paragraph}>{paragraph}</Prose>)}
      </section>
      <section id="toward-the-galactic-center" className="mw-journey" aria-labelledby="mw-journey-title">
        <div className="mw-reading">
          <h2 id="mw-journey-title">{galacticCenter.title}</h2>
          <p>Our solar system lies in the Orion Spur, well outside the crowded center. Start by looking at the whole galaxy, then change your angle to see what the first view hides. <a href="https://science.nasa.gov/solar-system/solar-system-facts/">NASA’s Solar System overview</a></p>
        </div>
        <div className="mw-journey-step" data-view="oblique">
          <Figure id="milky-way" hero galaxyPose="oblique" />
          <div className="mw-reading">
            <h3>Above the disk</h3>
            <p>Follow the spiral arms inward until they meet the bright central bar.</p>
            <a className="mw-studio-link" href="https://nasresearch.bio/institute/3d-studio?model=milky-way">Open the Milky Way model</a>
          </div>
        </div>
        <div className="mw-journey-step" data-view="edge">
          <Figure id="milky-way-edge" galaxyPose="edge" />
          <div className="mw-reading">
            <h3>Edge-on</h3>
            <p>Turn the same model sideways. The disk narrows to a thin band, and the dark dust lane cuts across the thicker, brighter bulge.</p>
            <a className="mw-studio-link" href={MILKY_WAY_EDGE_HREF}>Turn the Milky Way edge-on</a>
          </div>
        </div>
        <aside className="mw-observation mw-reading" aria-labelledby="roman-caption">
          <h3 id="roman-caption">Look toward the center with Roman</h3>
          <p>NASA’s Roman Space Telescope looked toward the center from inside the Milky Way. Its infrared mosaic shows about 300 million stars. It’s a broad view of the crowded core, not an exterior view of the galaxy or a close-up of its black hole.</p>
          <a href="https://science.nasa.gov/asset/roman/galactic-center/">Explore NASA’s mosaic and Deep Zoom</a>
        </aside>
        <div className="mw-journey-step" data-view="black-hole">
          <Figure id="sagittarius-a" galaxyPose="sagittarius"/>
          <div className="mw-reading">
            <h3>At Sagittarius A*</h3>
            <p>Orbit the simulation and watch light from gas behind the black hole bend into view above and below the dark center. The colors here are illustrative. The <a href="https://eventhorizontelescope.org/publications/first-sagittarius-event-horizon-telescope-results-i-shadow-supermassive-black-hole">Event Horizon Telescope’s radio image</a> is a separate observation at a much smaller scale than Roman’s mosaic.</p>
            <a className="mw-studio-link" href="https://nasresearch.bio/institute/3d-studio?model=sagittarius-a">Orbit the Sagittarius A* model</a>
          </div>
        </div>
      </section>
      <section className="mw-galactic-distance" aria-labelledby="mw-distance-label">
        <h2 id="mw-distance-label" aria-label={`About ${galacticDistance.number} ${galacticDistance.unit}`}>
          <span className="mw-distance-qualifier">About</span>
          <span className="mw-distance-value">{galacticDistance.number}</span>
          <span className="mw-distance-unit">{galacticDistance.unit}</span>
        </h2>
        <p>{galacticDistance.text}</p>
        <a href={galacticDistance.source} aria-label="Source: NASA’s Galactic Center mosaic">NASA Roman</a>
      </section>
      <section id="worlds-up-close">
        <div className="mw-reading">
          <h2>{editorial.sections[0].title}</h2>
        </div>
        <LivePlanetDeck />
        <div className="mw-reading mw-worlds-pair-intro">
          <hr className="mw-worlds-feature-break" />
          <h3>Saturn’s rings and an icy moon</h3>
          {editorial.worlds.slice(0,2).map(paragraph => <Prose key={paragraph}>{paragraph}</Prose>)}
        </div>
        <div className="mw-pair" role="group" aria-label="Saturn and Enceladus">
          <Figure id="saturn" galaxyPose="saturn" />
          <Figure id="enceladus" />
        </div>
        <div className="mw-reading"><Prose>{editorial.worlds[2]}</Prose></div>
        <Figure id="charon" galaxyPose="charon" />
      </section>
      <section id="a-comet-in-two-views">
        <div className="mw-reading"><h2>{editorial.sections[1].title}</h2></div>
        <ArticleCometViews />
        <div className="mw-reading"><Prose>{editorial.comet}</Prose></div>
      </section>
      <section className="mw-explore-close" id="explore-the-collection" aria-labelledby="mw-explore-title">
        <h2 id="mw-explore-title">{editorial.sections[3].title}</h2>
        <p>{editorial.explore}</p>
        <p className="mw-guest-note">Guests can open up to three models in 3D Studio. Create an account to explore all 25.</p>
        <a className="studio-announcement-cta__link" href={editorial.studioLink}>Open 3D Studio</a>
        <details className="mw-catalog-disclosure">
          <summary>Browse all 25 models</summary>
          <nav className="mw-catalog" aria-label="All 25 models in the Milky Way Collection">
            {catalogGroups.map(({label,models})=><div key={label}>
              <h3>{label}</h3>
              <ul>{models.map(model=><li key={model.id}>
                <a href={"https://nasresearch.bio/institute/3d-studio?model="+model.id}>{model.label}</a>
              </li>)}</ul>
            </div>)}
          </nav>
        </details>
      </section>
      <section className="mw-reading mw-model-notes" id="what-comes-from-the-data" aria-labelledby="mw-model-notes-title">
        <h2 id="mw-model-notes-title">{editorial.sections[4].title}</h2>
        <dl>
          {editorial.modelNotes.map(note=><div key={note.label}><dt>{note.label}</dt><dd>{note.text}</dd></div>)}
        </dl>
        <details id="sources" className="mw-article-sources"><summary>Sources and further reading</summary><ul>{articleSources.map(([title, organization, href])=><li key={href}><a href={href}>{title}</a><span>{organization}</span></li>)}</ul></details>
      </section>
        </ArticleGalaxyProvider>
      </article>
    </div>
    <UnlistedArticleBookmark />
    <RelatedResearch items={related} />
    <Footer />
  </div>;
}

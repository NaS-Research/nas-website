import SearchBreadcrumbs from "@/components/SearchBreadcrumbs";
import { listedResearch } from "@/lib/latestPublicResearch.mjs";
import ContextualText,{contextualParts} from '@/components/clinical-library/ContextualText';
import {coreDrugs} from '@/data/drugLibrary';
import StudioAnnouncementHero from "@/components/research/studio-announcement/StudioAnnouncementHero";
import StudioAnnouncementGallery from "@/components/research/studio-announcement/StudioAnnouncementGallery";
import { studioAnnouncement, studioAnnouncementOpening } from "@/data/studioAnnouncement.mjs";
import ComputingMilestoneArticle from '@/components/research/computing-milestone/ComputingMilestoneArticle';
import AnatomyStudioReleasePreview from '@/components/research/anatomy-release-preview/AnatomyStudioReleasePreview';
import ArticleToolbar, {ArticleByline} from "@/components/research/ArticleToolbar";
import {getArticleCitation} from "@/lib/articleTools.mjs";
import {researchPresentationHistory} from '@/data/researchPresentationHistory.mjs';
import PublicationContents from "@/components/research/PublicationContents";
import { articleHeaderDate } from "@/lib/articleHeaderDate.mjs";
import PublicationDate from "@/components/research/PublicationDate";
import RelatedResearch from "@/components/research/RelatedResearch";
import { getRelatedResearch } from "@/lib/relatedResearch.mjs";
import { publicationSectionTitle } from "@/lib/publicationHeadings";
import NicolePreviewInterface from "@/components/research/NicolePreviewInterface";
import MobileContents from "@/components/research/MobileContents";
import { publicationArtwork } from "@/data/publicationArtwork";
import PublicationArtwork from "@/components/research/PublicationArtwork";
import "@/components/research/publication-artwork.css";
import "./publication-refinements.css";
import "./paper-article.css";
import "./immersive-article.css";
import "@/components/research/publication-navigation.css";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import CortexNativeVisual from "@/components/research/CortexNativeVisual";
import DenialsWorkflowFigure from "@/components/research/DenialsWorkflowFigure";
import BbbStudyVisual from "@/components/research/BbbStudyVisual";
import PublicationActions from "@/components/research/PublicationActions";
import EvidenceFigure from "@/components/research/EvidenceFigure";
import CvaCoverVisual from "@/components/research/CvaCoverVisual";
import PublicationFigureGallery from "@/components/research/PublicationFigureGallery";
import PublicationSourceGroups from "@/components/research/PublicationSourceGroups";
import { Fragment } from "react";
import { getResearchItem, researchItems, researchDrafts } from "@/data/researchLibrary";
import { getResearchPdfUrl, getResearchOpeningLabel, scientificAreaForArticle } from "@/data/researchTaxonomy.mjs";

function SourceReferences({ references = [], inDisclosure }) {
  if (!references.length) return null;
  return <sup className="publication-source-references">
    {references.map((number, index) => <span key={number}>
      {index > 0 && ", "}<a href={`#source-${number}`} data-native-scroll={inDisclosure || undefined} aria-label={`Source ${number}`}>{number}</a>
    </span>)}
  </sup>;
}

function PublicationBlock({ block, resolveParts, sourceRefs, inDisclosure }) {
  if (!block.includes("●")) return <p><ContextualText parts={resolveParts(block)}/><SourceReferences inDisclosure={inDisclosure} references={sourceRefs} /></p>;

  const [intro, ...items] = block.split("●").map((part) => part.trim()).filter(Boolean);
  const hasIntro = !block.trimStart().startsWith("●");

  return (
    <>
      {hasIntro && <p><ContextualText parts={resolveParts(intro)}/></p>}
      <ul className="publication-list">
        {(hasIntro ? items : [intro, ...items]).map((item) => (
          <li key={item}><ContextualText parts={resolveParts(item)}/></li>
        ))}
      </ul>
    </>
  );
}

function PublicationFigure({ figure, inDisclosure }) {
  if (figure.kind === "evidence") return <EvidenceFigure figure={figure}><SourceReferences inDisclosure={inDisclosure} references={figure.sourceRefs} /></EvidenceFigure>;
  return <figure className="publication-study-figure">
    <Image src={figure.src} alt={figure.alt} width={2100} height={figure.height} sizes="(max-width: 800px) 100vw, 900px" />
    <figcaption>{figure.caption} <a className="publication-figure-expand" href={figure.src} target="_blank" rel="noopener noreferrer">Open full-size figure ↗</a></figcaption>
  </figure>;
}

export const revalidate = 300;

export function generateStaticParams() {
  return [...researchItems, ...researchDrafts]
    .filter((item) => !item.dedicatedRoute)
    .map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = getResearchItem(slug);
  if (!item) return {};
  return {
    title: `${item.title} | NaS Research`,
    description: item.abstract,
    ...(!listedResearch([item]).length ? { robots: { index: false, follow: false } } : {}),
    authors: item.authors.map((name) => ({ name })),
    alternates: { canonical: `/research/${item.slug}` },
    openGraph: {
      title: item.title,
      ...(item.slug === "heart-disease-deaths-and-age-adjusted-rates" && { section: item.area }),
      description: item.abstract,
      url: `/research/${item.slug}`,
      siteName: "NaS Research",
      type: "article",
      ...(item.publicationStatus === "draft" ? {} : { publishedTime: item.publishedAt || item.dateISO }),
      authors: item.authors,
      images: [
        {
          url: publicationArtwork[item.slug]?.src || "/og.png",
          ...(publicationArtwork[item.slug]?.width ? { width: publicationArtwork[item.slug].width, height: publicationArtwork[item.slug].height } : {}),
          alt: `${item.title} by NaS Research`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.abstract,
      images: [publicationArtwork[item.slug]?.src || "/og.png"],
    },
  };
}

export default async function ResearchPublicationPage({ params }) {
  const { slug } = await params;
  const item = getResearchItem(slug);
  if (!item) notFound();
  const breadcrumbs = listedResearch([item]).length > 0 && <SearchBreadcrumbs trail={[["Research", "/research"], [item.title, "/research/" + item.slug]]} />;
  if (item.slug === "building-the-next-stage-of-nas-computing") return <>{breadcrumbs}<ComputingMilestoneArticle preview={false}/></>;

  const articleToolbar = <ArticleToolbar item={item}/>;
  if (slug === "introducing-anatomy-studio") {
    return <>{breadcrumbs}<AnatomyStudioReleasePreview published articleToolbar={articleToolbar}/></>;
  }

  const visibleDate = articleHeaderDate(item);
  const scientificArea = scientificAreaForArticle(item);
  const isHeartDataNote = item.slug === "heart-disease-deaths-and-age-adjusted-rates";
  const hasCollapsibleSourceNote = isHeartDataNote || (item.sourcesPresentation === "disclosure" && item.sources?.length === 1);
  const isResearchPublication = ["Publications", "Research Notes"].includes(item.type) || Boolean(item.citable);
  const showCitation = isResearchPublication && !isHeartDataNote;
  const pdfUrl = getResearchPdfUrl(item);
  const openingLabel = getResearchOpeningLabel(item);
  const isPaperArticle = item.variant === "paper";
  const isOriginStory = item.variant === "institutional-origin";
  const hasHeroVideo = Boolean(item.heroVideo);
  const hasHeroImage = false;
  const isStudioAnnouncement = item.slug === studioAnnouncement.slug;
  const titleAccent = isStudioAnnouncement ? "3D Studio" : item.titleAccent;
  const hasImmersiveHero = item.slug === "blood-brain-barrier-prediction-audit" || isStudioAnnouncement;
  const hasStandaloneArtwork = !hasImmersiveHero && !hasHeroVideo && item.showArticleArtwork !== false && Boolean(publicationArtwork[item.slug]);
  const hasLeadVisual = hasStandaloneArtwork || hasHeroVideo || hasImmersiveHero || item.coverVisual === "cva-molecular-network";
  const ReadingSurface = hasImmersiveHero ? "div" : Fragment;
  const citation = getArticleCitation(item);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.abstract,
    ...(item.publicationStatus === "draft" ? { dateCreated: item.dateISO } : { datePublished: item.publishedAt || item.dateISO }),
    ...(item.updatedDateISO ? { dateModified: item.updatedDateISO } : {}),
    version: item.version,
    image: new URL(publicationArtwork[item.slug]?.src || "/og.png", "https://nasresearch.bio").href,
    mainEntityOfPage: `https://nasresearch.bio/research/${item.slug}`,
    url: `https://nasresearch.bio/research/${item.slug}`,
    author: item.authors.map((name) => ({
      "@type": item.affiliation ? "Person" : "Organization",
      name,
      ...(item.affiliation ? { affiliation: { "@type": "Organization", name: item.affiliation } } : {}),
    })),
    publisher: { "@id": "https://nasresearch.bio/#organization", "@type": "Organization", name: "NaS Research", url: "https://nasresearch.bio" },
  };
  const related = getRelatedResearch(item, researchItems);
  const linkedTerms = new Set();

  const publicationDetails = (<>
          <ArticleByline item={item}/>
          {articleToolbar}
          {item.reviewState && <p className="publication-review-state">{item.reviewState}</p>}
  </>);

  return (
    <div data-article-slug={item.slug} data-presentation-version={researchPresentationHistory[0].version} className={`nas-page publication-page${hasImmersiveHero ? " publication-page--immersive" : ""}${isPaperArticle ? " publication-page--paper" : ""}${item.theme === "dark" ? " publication-page--dark" : ""}`}>
      {breadcrumbs}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <header className={`publication-hero ${isOriginStory ? "publication-hero--origin" : ""} ${hasHeroVideo ? "publication-hero--place" : ""} ${hasHeroImage ? "publication-hero--visual" : ""}`}>
        {isStudioAnnouncement && <StudioAnnouncementHero poster={publicationArtwork[item.slug].src} />}
        {hasImmersiveHero && !isStudioAnnouncement && <>
          <div className="publication-immersive-image">
            <Image src={publicationArtwork[item.slug].src} unoptimized={(publicationArtwork[item.slug].src)?.startsWith("https://d2jscton1nmbq9.cloudfront.net/public-media/")} alt={publicationArtwork[item.slug].alt} fill sizes="100vw" priority />
          </div>
          <div className="publication-immersive-shade" aria-hidden="true" />
        </>}
        {hasHeroVideo && (
          <>
            <video
              className="publication-hero__place-video"
              src={item.heroVideo}
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
            />
            <div className="publication-hero__place-shade" aria-hidden="true" />
          </>
        )}
        {hasHeroImage && (
          <>
            <div
              className="publication-hero__visual-image"
              style={{ "--publication-hero-image": `url("${item.heroImage}")` }}
              aria-hidden="true"
            />
            <div className="publication-hero__visual-shade" aria-hidden="true" />
          </>
        )}
        <div className="nas-shell publication-hero__inner">
          <Link href="/research" className="publication-back">← Research library</Link>
          {isPaperArticle && !hasImmersiveHero && <Image className="publication-paper-mark" src="/assets/images/NaSLogo-transparent-hd.png" alt="NaS gold emblem" width={76} height={76} priority />}
          {visibleDate ? (
            <div className="publication-meta-line publication-meta-line--dated">
              <PublicationDate item={item} />
              {scientificArea && <Link href={`/research?area=${encodeURIComponent(scientificArea)}`}>{scientificArea}</Link>}
            </div>
          ) : item.dateISO < "2026-12-01" ? (
            <div className="publication-meta-line">
              <Link href={`/research?area=${encodeURIComponent(item.area)}`}>{item.area}</Link>
              <Link href={`/research?type=${encodeURIComponent(item.type)}`}>{item.type}</Link>
            </div>
          ) : null}
          <h1>
            {titleAccent && item.title.endsWith(titleAccent)
              ? <>{item.title.slice(0, -titleAccent.length)}<span className="studio-announcement-title-accent">{titleAccent}</span></>
              : item.title}
          </h1>
          <p className="publication-abstract">{item.abstract}</p>
          {!hasImmersiveHero && <>
            <ArticleByline item={item}/>
            {!hasLeadVisual && articleToolbar}
            {item.reviewState && <p className="publication-review-state">{item.reviewState}</p>}
          </>}
        </div>
      </header>

      {hasStandaloneArtwork && <PublicationArtwork slug={item.slug} hero />}
      {item.coverVisual === "cva-molecular-network" && <CvaCoverVisual />}
      {hasLeadVisual && !hasImmersiveHero && <div className="publication-toolbar-after-artwork" data-toolbar-placement="after-lead-visual">{articleToolbar}</div>}
      <ReadingSurface {...(hasImmersiveHero ? { className: "publication-reading-surface", ...(isStudioAnnouncement ? {"data-article-reading-surface": "", tabIndex: -1} : {}) } : {})}>
      <MobileContents sections={item.sections.map(({ id, title }) => ({ id, title }))} hasSources={Boolean(item.sources?.length)} hasCitation={showCitation} summaryLabel={openingLabel} />
      <div className="nas-shell publication-layout">
        <PublicationContents sections={item.sections.map(({ id, title, level }) => ({ id, title: publicationSectionTitle(title), level }))} hasSources={Boolean(item.sources?.length)} hasCitation={showCitation} summaryLabel={openingLabel} />

        <article className="publication-body" {...(item.releaseCta || isHeartDataNote ? {"data-article-reading-surface": "", tabIndex: -1} : {})}>
          {hasImmersiveHero && <div className="publication-reading-details">{publicationDetails}</div>}
          <section id="summary" className="publication-summary">
            <p className="publication-section-label">{openingLabel}</p>
            <p>{item.summary}</p>
            {isHeartDataNote && item.narrationTranscript && (
              <details className="heart-summary-transcript">
                <summary>Audio summary transcript</summary>
                {item.narrationTranscript.map(text => <p key={text}>{text}</p>)}
              </details>
            )}
            {isStudioAnnouncement && studioAnnouncementOpening.map(text => <p key={text}>{text}</p>)}

          </section>

          {isStudioAnnouncement && <StudioAnnouncementGallery kind="featured" />}

          {item.pullQuote && (
            <blockquote className="publication-pullquote">
              <span aria-hidden="true">“</span>
              <p>{item.pullQuote}</p>
              <cite>{item.pullQuoteAttribution ?? item.authors.join(", ")}</cite>
            </blockquote>
          )}

          {item.sections.map((section) => (
            <section
              id={section.id}
              className={`publication-section publication-section--level-${section.level ?? 1}`}
              key={section.id}
            >
              {section.level === 2 ? <h3>{publicationSectionTitle(section.title)}</h3> : <h2>{publicationSectionTitle(section.title)}</h2>}
              {(section.blocks ?? section.paragraphs).map((block, index) => (
                <Fragment key={`${section.id}-${index}`}>
                  <PublicationBlock inDisclosure={isHeartDataNote} block={block} sourceRefs={section.citationsByParagraph?.[index]}
                    resolveParts={text=>contextualParts(text.replaceAll('*',''),'research:'+item.slug+':'+section.id,linkedTerms,coreDrugs)} />
                  {section.figures?.filter((figure) => figure.afterParagraph === index).map((figure) => <PublicationFigure inDisclosure={isHeartDataNote} figure={figure} key={figure.src} />)}
                </Fragment>
              ))}
              {isStudioAnnouncement && section.id === "look-closer" && <StudioAnnouncementGallery kind="studies" />}
              {isStudioAnnouncement && section.id === "medicines-and-devices" && <StudioAnnouncementGallery kind="examples" />}
              {item.slug === "introducing-nas-workspace" && section.id === "nicole" && <NicolePreviewInterface />}
              {section.resultsTable && !section.resultsTablePresentation && <div className="publication-results-table"><table>
                <caption>{section.resultsTableCaption ?? "Primary results with 95% position-cluster bootstrap intervals"}</caption>
                <thead><tr>{section.resultsTable[0].map((cell) => <th scope="col" key={cell}>{cell}</th>)}</tr></thead>
                <tbody>{section.resultsTable.slice(1).map((row) => <tr key={row[0]}>{row.map((cell, i) => i === 0 ? <th scope="row" key={i}>{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody>
              </table></div>}
              {section.resultsTable && section.resultsTablePresentation && (
                <div id={section.resultsTablePresentation?.id} className={`publication-results-table${section.resultsTablePresentation?.variant === "editorial" ? " publication-results-table--editorial" : ""}`}>
                  <table aria-describedby={section.resultsTablePresentation?.note ? `${section.id}-table-note` : undefined}>
                    <caption>
                      {section.resultsTablePresentation?.title
                        ? <><span className="publication-results-table__eyebrow">{section.resultsTablePresentation.label}</span><strong>{section.resultsTablePresentation.title}</strong><span>{section.resultsTableCaption}</span></>
                        : <>{section.resultsTablePresentation?.label && <strong>{section.resultsTablePresentation.label}</strong>}{section.resultsTableCaption ?? "Primary results with 95% position-cluster bootstrap intervals"}</>}
                    </caption>
                    <thead><tr>{section.resultsTable[0].map((cell) => <th scope="col" key={cell}>{cell}</th>)}</tr></thead>
                    <tbody>{section.resultsTable.slice(1).map((row) => (
                      <tr key={row[0]}>{row.map((cell, i) => i === 0
                        ? <th scope="row" key={i}>{cell}</th>
                        : <td className={row[0] === section.resultsTablePresentation?.highlight?.row && i === section.resultsTablePresentation?.highlight?.column ? "publication-results-table__highlight" : undefined} key={i}>{section.resultsTablePresentation?.percentageColumn === i && /^\d+(?:\.\d+)?%$/.test(cell)
                            ? <span className="publication-results-table__rate"><span aria-hidden="true" className="publication-results-table__track"><i style={{ width: cell }} /></span><span>{cell}</span></span>
                            : cell}</td>
                      )}</tr>
                    ))}</tbody>
                  </table>
                  {section.resultsTablePresentation?.note && <p className="publication-results-table__note" id={`${section.id}-table-note`}>{section.resultsTablePresentation.note}</p>}
                </div>
              )}
              {section.tableSourceRefs && <p className="publication-table-source">Source<SourceReferences references={section.tableSourceRefs} /></p>}
              {section.figures?.filter((figure) => figure.afterParagraph === undefined).map((figure) => <PublicationFigure inDisclosure={isHeartDataNote} figure={figure} key={figure.src} />)}
              {section.figureGallery?.length > 0 && <PublicationFigureGallery figures={section.figureGallery} />}
              {item.workflowFigureSection === section.id && <DenialsWorkflowFigure />}
              {item.slug === "blood-brain-barrier-prediction-audit" && <BbbStudyVisual section={section.id} />}
              {item.visualsBySection?.[section.id]?.map((visual) => (
                <CortexNativeVisual visual={visual} key={visual.kind === "table" ? visual.number : visual.title} />
              ))}
            </section>
          ))}

          {isStudioAnnouncement && (
            <div className="studio-announcement-cta">
              <Link href="/institute/3d-studio" className="studio-announcement-cta__link" aria-describedby="studio-access-note">
                Explore 3D Studio <span aria-hidden="true">→</span>
              </Link>
              <p id="studio-access-note" className="studio-announcement-cta__note">
                Create an account or sign in to access the full 3D Studio.
              </p>
            </div>
          )}

          {item.releaseCta && (
            <div className="studio-announcement-cta">
              <Link href={item.releaseCta.href} className="studio-announcement-cta__link" aria-describedby={item.releaseCta.note ? "release-access-note" : undefined}>
                {item.releaseCta.label}
              </Link>
              {item.releaseCta.note && <p id="release-access-note" className="studio-announcement-cta__note">{item.releaseCta.note}</p>}
            </div>
          )}

          {item.sources?.length > 0 && (hasCollapsibleSourceNote ? (
            <details className="publication-sources-note">
              <summary id="sources">{item.sourcesHeading ?? "Sources and further reading"}</summary>
              {isHeartDataNote ? <>
                <p>{item.sourcesIntro}</p>
                <ol>
                  {item.sources.map((source, index) => (
                    <li key={source.url} id={`source-${index + 1}`}>
                      <p><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></p>
                      {source.role && <p>{source.role}</p>}
                    </li>
                  ))}
                </ol>
              </> : (
                <p id="source-1"><a href={item.sources[0].url} target="_blank" rel="noreferrer">{item.sources[0].title}</a> {item.sourcesIntro}</p>
              )}
            </details>
          ) : (
            <section id="sources" className="publication-section publication-sources">
              <h2>{item.sourcesHeading ?? "Sources and further reading"}</h2>
              <p>
                {item.sourcesIntro ?? "This publication draws on the institutional and government sources listed below. Links open in a new tab."}
              </p>
              {item.sourceGroups?.length ? <PublicationSourceGroups sources={item.sources} groups={item.sourceGroups} /> : (
              <ol>
                {item.sources.map((source, index) => (
                  <li id={`source-${index + 1}`} key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.title}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                    {source.citation && <p className="publication-source-citation">{source.citation}</p>}
                    {source.role && <p className="publication-source-role">{source.role}</p>}
                    {source.links?.length > 0 && <div className="publication-source-links">{source.links.map((link) => <a href={link.url} target="_blank" rel="noreferrer" key={link.url}>{link.label} ↗</a>)}</div>}
                  </li>
                ))}
              </ol>
              )}
            </section>
          ))}

          {item.collaboration && (
            <section className="publication-collaboration" aria-labelledby="publication-collaboration-title">
              <p className="publication-section-label">{item.collaboration.eyebrow}</p>
              <h2 id="publication-collaboration-title">{item.collaboration.title}</h2>
              <p>{item.collaboration.body}</p>
              <Link className="publication-collaboration__action" href={item.collaboration.href}>
                {item.collaboration.label} <span aria-hidden="true">↗</span>
              </Link>
            </section>
          )}

          {showCitation && <section id="citation" className="publication-section publication-citation">
            <p className="publication-section-label">Publication details</p>
            <h2>Cite this work</h2>
            <p className="publication-citation__text">Copy the full citation for this work.</p>
            <PublicationActions citation={citation} pdfUrl={pdfUrl} pdfVersion={item.pdfVersion}  />
            {publicationArtwork[item.slug]?.creditUrl && <p className="publication-note"><a href={publicationArtwork[item.slug].creditUrl}>Artwork credits and license ↗</a></p>}
            {item.reproducibilityUrl && <a className="publication-resource-link" href={item.reproducibilityUrl}>Download data and analysis <span aria-hidden="true">↗</span></a>}
            <p className="publication-note">
              {item.publicationNote ?? "This web publication is the current version of record. Updates will be reflected through the document’s version history."}
            </p>
          </section>}

          {!isResearchPublication && publicationArtwork[item.slug]?.creditUrl && <p className="publication-note"><a href={publicationArtwork[item.slug].creditUrl}>Artwork credits and license ↗</a></p>}

          {item.revisionNote && <p className="publication-note">{item.revisionNote}</p>}


        </article>
      </div>
      <RelatedResearch items={related} />
      <Footer />
      </ReadingSurface>
    </div>
  );
}

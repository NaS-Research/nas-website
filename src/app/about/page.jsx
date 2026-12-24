import { completePageMetadata } from "@/lib/pageMetadata.mjs";
import Link from "next/link";
import Footer from "@/components/Footer";
import ArtworkFilm from "@/components/research/ArtworkFilm";
import "./about.css";

const description = "NaS Research conducts computational studies and builds software and learning resources for the life sciences from Hyde Park, Chicago.";

export const metadata = completePageMetadata({
  title: "About | NaS Research",
  description,
  alternates: { canonical: "/about" },
  openGraph: { title: "About NaS Research", description, url: "/about", type: "website" },
});

const currentWork = [
  {
    title: "Research",
    description: "Read our computational studies, publications, and research notes, including the methods and evidence behind the results.",
    href: "/research",
    action: "Browse the research library",
  },
  {
    title: "Products",
    description: "Explore the software we build for research and healthcare workflows, including NaS Cortex and NaS Denials.",
    href: "/products",
    action: "Explore products",
  },
  {
    title: "NaS Institute",
    description: "Study the life sciences through lessons, films, interactive models in 3D Studio, and the Drug Library.",
    href: "/institute",
    action: "Visit NaS Institute",
  },
];

const proposedDivisions = [
  {
    title: "Research & Development",
    description: "Study questions across the life sciences and draw on chemistry, physics, materials science, and engineering to turn findings into methods and tools people can test.",
  },
  {
    title: "NaS Institute",
    description: "Expand today’s learning resources with fellowships, advanced training, mentorship, and shared labs. A proposed venture studio would help researchers assess whether discoveries could become useful products or independent companies.",
  },
  {
    title: "Robotics & Manufacturing",
    description: "Develop robotic labs, precision production, and services for handling, storing, and distributing scientific materials. Trained staff would oversee quality and safe operation.",
  },
  {
    title: "BioBank & Insights",
    description: "Build biological collections and scientific datasets with documented origins, quality, and permitted uses. Analysis tools would help researchers study those resources within their consent and access conditions.",
  },
];

export default function AboutPage() {
  return (
    <div className="nas-page about-nas">
      <div data-page-main>
        <header className="nas-shell about-opening">
          <div className="about-opening-copy">
            <p className="about-label">About NaS Research</p>
            <h1>A home for the <span>life sciences.</span></h1>
            <p className="about-lede">We conduct computational research and build software and learning resources for the life sciences.</p>
            <div className="about-links">
              <a className="about-primary" href="#purpose">Explore our work <span aria-hidden="true">↓</span></a>
              <a className="about-link" href="#vision">Long-term vision <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <figure className="about-place">
            <div className="about-place-image">
              <ArtworkFilm src="https://d2jscton1nmbq9.cloudfront.net/public-media/3e6222521a1095bb02398f9f2b687e67886ff1c61aef15d2121a0390726b18e7/web.mp4" poster="https://d2jscton1nmbq9.cloudfront.net/public-media/3b1f37747c0d53da005ea7cbadefab385c8819bc44cfb8bc439bbc5ac2446e37/web.webp"
                alt="Aerial footage of Chicago" />
            </div>
            <figcaption>Hyde Park, Chicago</figcaption>
          </figure>
        </header>

        <section id="purpose" className="nas-shell about-section">
          <div className="about-section-intro">
            <h2>What we do today</h2>
            <p>NaS is a founder-led research organization. We publish our work, build tools for people who work with scientific information, and make the life sciences easier to explore.</p>
          </div>
          <ul className="about-work">
            {currentWork.map(({ title, description, href, action }) => (
              <li key={href}>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link className="about-link" href={href}>{action} <span aria-hidden="true">→</span></Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="vision" className="about-vision">
          <div className="nas-shell about-section">
            <div className="about-section-intro">
              <h2>What we’re building toward</h2>
              <p>Our long-term plan brings research, education, laboratories, and production into one life sciences institution. We envision four divisions supported by shared computing.</p>
            </div>
            <div className="about-divisions">
              {proposedDivisions.map(({ title, description }) => (
                <details className="about-division" name="about-divisions" key={title}>
                  <summary>{title}<span aria-hidden="true">+</span></summary>
                  <p>{description}</p>
                </details>
              ))}
            </div>
            <div className="about-zeta">
              <h3>Zeta</h3>
              <p>Our proposed shared computing resource would support simulation, data analysis, model development, and research software across the four divisions.</p>
            </div>
          </div>
        </section>

        <section className="nas-shell about-section about-chicago">
          <div>
            <h2>Rooted in Chicago</h2>
            <p>NaS is led by Dalron J. Robertson, whose background in biology and software engineering shaped the organization. We’re building in Hyde Park with a long-term interest in supporting science education and careers on the South Side and across Chicago.</p>
            <Link className="about-link" href="/research/why-hyde-park">Why Hyde Park <span aria-hidden="true">→</span></Link>
          </div>
          <div className="about-campus">
            <p className="about-label">Proposed campus</p>
            <h3>Nicole Park</h3>
            <p>Our campus concept would bring research facilities, teaching spaces, and shared laboratories together. Funding, suitable sites, approvals, and operating capacity would shape its timing and scale.</p>
            <p>We want residents and community partners to help shape how the campus would serve Chicago.</p>
          </div>
        </section>

        <section className="nas-shell about-section about-standards">
          <h2>How we work</h2>
          <div className="about-values">
            <article>
              <h3>Scientific integrity</h3>
              <p>We ground claims in evidence, describe methods so others can scrutinize them, and make clear where the evidence falls short.</p>
            </article>
            <article>
              <h3>Care and stewardship</h3>
              <p>We protect the people, specimens, and information entrusted to us. As we take on new kinds of work, we plan the safeguards and qualified review each activity requires.</p>
            </article>
          </div>
          <Link className="about-primary" href="/support">Work with NaS <span aria-hidden="true">→</span></Link>
        </section>
      </div>
      <Footer />
    </div>
  );
}

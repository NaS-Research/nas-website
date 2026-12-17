import "./home-refinements.css";
import {researchItems} from "@/data/researchLibrary";
import {publicationArtwork} from "@/data/publicationArtwork";
import {homeResearchSlides} from "@/lib/latestPublicResearch.mjs";
import HeroSection from "@/components/sections/HeroSection";
import HomeComputingFeature from "@/components/sections/HomeComputingFeature";
import HomeFeatureReveal from "@/components/sections/HomeFeatureReveal";
import Featured from "@/components/sections/Featured";
import HomeLearnFeature from "@/components/sections/HomeLearnFeature";
import HomeModelOfDay from "@/components/sections/HomeModelOfDay";
import { HOME_MODEL_ROSTER } from "@/lib/anatomy-studio/home-model-roster.mjs";
import { getModelOfTheDay } from "@/lib/anatomy-studio/model-of-the-day.mjs";
import CurrentResearch from "@/components/sections/CurrentResearch";
import WorkWithNas from "@/components/sections/WorkWithNas";
import Footer from "@/components/Footer";

// Resolve publication times on the server for each request. An earlier cached
// copy of the homepage must not outlive an article’s public release time.
export const dynamic = 'force-dynamic';

// Keep social-card branding concise without replacing the inherited SEO title.
export const metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "NaS Research",
    url: "/", siteName: "NaS Research", type: "website",
    images: [{ url: "/nas-logo-share-v1.png", width: 1200, height: 630, alt: "NaS Research" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NaS Research",
    images: ["/nas-logo-share-v1.png"],
  },
};

export default function Home() {
  return (
    <>
      {/*
        The original Nicole prompt hero is preserved in
        components/sections/LegacyChatHero.jsx for a future public release.
      */}
      <HeroSection slides={homeResearchSlides(researchItems, publicationArtwork)} />

      <section className="nas-shell home-research-identity" aria-labelledby="home-research-identity-title">
        <div><p className="nas-kicker">NaS Research · Chicago</p><h2 id="home-research-identity-title">Science, built for what’s next.</h2></div>
        <div><p>NaS brings research, scientific tools, and learning together to explore questions that matter.</p></div>
      </section>
      <HomeFeatureReveal computing={<HomeComputingFeature />}>
        <HomeModelOfDay models={HOME_MODEL_ROSTER} initialModel={getModelOfTheDay(HOME_MODEL_ROSTER)} />
        <HomeLearnFeature />
      </HomeFeatureReveal>
      <Featured />
      <CurrentResearch />
      <WorkWithNas />

      <Footer />
    </>
  );
}

import ArticleDockVisibility from '@/components/research/ArticleDockVisibility';
import ArticleVisitNavigation from '@/components/research/ArticleVisitNavigation';
import {researchItems} from '@/data/researchLibrary';
import {computingRevealBoot} from '@/lib/computingPageReveal.mjs';
import NicoleProvider from '@/components/nicole/NicoleProvider';
import MemberProvider from "@/components/member/MemberProvider";
import PersonalTools from "@/components/member/PersonalTools";
import { WorkspaceAccountProvider } from "@/components/member/WorkspaceAccount";
import "@/components/member/member.css";
import "./globals.css";
import "./accessibility.css";
import "./publication-logo.css";
import Navbar from "@/components/Navbar";
import { authReady, emailEnabled } from "@/lib/auth/config.mjs";
import PageNavigationMotion from "@/components/PageNavigationMotion";

const siteDescription =
  "NaS Research is a life sciences research institute in Chicago. Explore biomedical research, scientific tools, and NaS Learn, including our drug reference library.";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://nasresearch.bio/#organization",
  name: "NaS Research",
  alternateName: "NaS",
  url: "https://nasresearch.bio",
  logo: "https://nasresearch.bio/web-app-manifest-512x512.png",
  description: siteDescription,
  foundingLocation: {
    "@type": "Place",
    name: "Chicago, Illinois",
  },
  sameAs: [
    "https://www.linkedin.com/company/nasresearch/",
    "https://www.instagram.com/nasresearch/",
  ],
  founder: {
    "@type": "Person",
    name: "Dalron J. Robertson",
  },
};

export const metadata = {
  /* ---------- Basic identity ---------- */
  title: "NaS Research | Biomedical Research & Life Science Tools",
  description: siteDescription,
  authors: [{ name: "NaS Research", url: "https://nasresearch.bio" }],
  creator: "NaS Research",
  publisher: "NaS Research",
  category: "Science and research",
  keywords: [
    "NaS Research",
    "NaS",
    "life science research",
    "scientific discovery",
    "scientific infrastructure",
    "biomedical research",
    "knowledge systems",
    "research tools",
    "Chicago research",
  ],
  metadataBase: new URL("https://nasresearch.bio"),

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
    other: [{ rel: "mask-icon", url: "/favicon.svg", color: "#000000" }],
  },

  /* ---------- Open Graph / social preview ---------- */
  openGraph: {
    siteName: "NaS Research",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: new URL("/nas-logo-share-v1.png", new URL("https://nasresearch.bio")).href,
        width: 1200,
        height: 630,
        alt: "NaS Research — gold NaS logo on black",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    images: ["/nas-logo-share-v1.png"],
  },

  /* ---------- SEO helpers ---------- */
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },

};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, { "@context": "https://schema.org", "@type": "WebSite", "@id": "https://nasresearch.bio/#website", url: "https://nasresearch.bio", name: "NaS Research", alternateName: "NaS", inLanguage: "en-US", publisher: { "@id": "https://nasresearch.bio/#organization" } }]).replace(/</g, "\\u003c"),
          }}
        />
        {/* Favicons & PWA assets */}
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="96x96"  href="/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/web-app-manifest-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/web-app-manifest-512x512.png" />
        <link rel="mask-icon" href="/favicon.svg" color="#000000" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#000000" />
      </head>
      <body className="bg-red-500 min-h-screen antialiased">
        <script id="computing-reveal-boot" dangerouslySetInnerHTML={{__html:computingRevealBoot}}/>
        <a className="nas-skip-link" href="#main-content">Skip to content</a>
        <MemberProvider><ArticleDockVisibility><NicoleProvider><WorkspaceAccountProvider><Navbar authEnabled={authReady()} passwordResetEnabled={emailEnabled()} />
        <ArticleVisitNavigation paths={researchItems.map(item => `/research/${item.slug}`)} />
        <PageNavigationMotion />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main><PersonalTools /></WorkspaceAccountProvider></NicoleProvider></ArticleDockVisibility></MemberProvider>
      </body>
    </html>
  );
}

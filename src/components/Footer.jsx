"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMember } from "@/components/member/MemberProvider";
import { researchTypeGroups } from "@/data/researchTaxonomy.mjs";
import { scrollPageTo } from "@/lib/pageScroll.mjs";
import "./footer.css";

const groups = [
  {
    title: "Research",
    href: "/research",
    links: [
      ["Research areas", "/research/areas"],
      ["Research library", "/research"],
      ...Object.keys(researchTypeGroups).map(title => [title, `/research?type=${encodeURIComponent(title)}`]),
    ],
  },
  {
    title: "Institute",
    href: "/institute",
    links: [
      ["3D Studio", "/institute/3d-studio", true],
      ["Conditions Library", "/institute/conditions-library"],
      ["Clinical Signs", "/institute/clinical-signs"],
      ["Drug Library", "/institute/drug-library"],
      ["Learning Library", "/institute/library"],
      ["Medical Terminology", "/institute/medical-terminology/glossary"],
      ["YouTube", "/institute/watch"],
    ],
  },
  {
    title: "Products",
    href: "/products",
    links: [["3D Collections", "/products/3d-collections"], ["NaS Denials", "/products#denials"]],
  },
  {
    title: "About NaS",
    href: "/about",
    links: [["Our purpose", "/about"], ["Work with NaS", "/support"], ["Sitemap", "/sitemap"]],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const member = useMember();
  const previewLinks = member?.authenticated && member.footerPath === pathname ? member.footerPreviewLinks ?? [] : [];
  return (
    <footer className="site-closing" aria-label="Site footer">
      <div className="site-closing__inner">
        <div className="site-closing__social">
          <span>Follow NaS</span>
          <a href="https://www.instagram.com/nasresearch/">Instagram</a>
          <a href="https://www.linkedin.com/company/nasresearch/">LinkedIn</a>
          <a href="https://x.com/NaSResearch?s=20" aria-label="NaS Research on X">X</a>
        </div>
        <div className="site-closing__main">
          <div className="site-closing__identity">
            <Link href="/" className="site-closing__brand" aria-label="NaS Research home">NaS<span>Research</span></Link>
            <p>Research and tools<br />for the life sciences.</p>
            <span className="site-closing__location">Chicago, Illinois</span>
          </div>
          <nav className="site-closing__navigation" aria-label="Footer navigation">
            {groups.map(({ title, href, links }) => {
              const visibleLinks = title === "Institute" && previewLinks.length
                ? [...links, ...previewLinks
                    .filter(preview => !links.some(([, url]) => url === preview.href))
                    .map(({ label, href }) => [href === "/institute/medical-terminology" ? label+" · Owner preview" : label, href, true])]
                    .sort(([a], [b]) => a.localeCompare(b, "en"))
                : links;
              return (
                <div className="site-closing__group" key={title}>
                  <h2><Link href={href}>{title}</Link></h2>
                  <ul>
                    {visibleLinks.map(([label, href, skipPrefetch]) => (
                      <li key={href}><Link href={href} prefetch={skipPrefetch || href.includes("?") ? false : undefined}>{label}</Link></li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
        <div className="site-closing__base">
          <p>© {new Date().getFullYear()} NaS Research</p>
          <nav aria-label="Legal"><Link href="/legal/privacy">Privacy</Link><Link href="/legal/terms">Terms</Link></nav>
          <button type="button" onClick={() => scrollPageTo(document.body)}>Back to top <span aria-hidden="true">↑</span></button>
        </div>
      </div>
    </footer>
  );
}

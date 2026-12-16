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
    links: [
      ["Research library", "/research"],
      ["Research areas", "/research/areas"],
      ...Object.keys(researchTypeGroups).map(title => [title, `/research?type=${encodeURIComponent(title)}`]),
    ],
  },
  {
    title: "Institute",
    links: [["3D Studio", "/learn/anatomy"], ["Learning Library", "/learn/library"], ["Watch", "/learn/watch"], ["Drug Library", "/learn/pharmacy/drugs"]],
  },
  {
    title: "About NaS",
    links: [["Our purpose", "/about"], ["Work with NaS", "/support"], ["Page directory", "/sitemap"]],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const member = useMember();
  const previewLinks = member?.authenticated && member.footerPath === pathname ? member.footerPreviewLinks : [];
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
            {groups.map((group) => <div className="site-closing__group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map(([label, href]) => (
                  <li key={href}><Link href={href} prefetch={href.includes("?") ? false : undefined}>{label}</Link></li>
                ))}
                {group.title === "Institute" && previewLinks?.map(({ label, href }) => (
                  <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>
                ))}
              </ul>
            </div>)}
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

"use client";

import { useMember } from "@/components/member/MemberProvider";
import Link from "next/link";
import "./home-learn.css";

const learningPaths = [
  { number: "01", title: "Learning Library", description: "Lessons across the life sciences.", href: "/institute/library", detail: "Browse the library" },
  { number: "02", title: "3D Studio", description: "Explore anatomy, medicines, and devices in 3D.", href: "/institute/3d-studio", detail: "Open 3D Studio" },
  { number: "03", title: "Drug Library", description: "Mechanisms, uses, and safety.", href: "/institute/drug-library", detail: "Browse medications" },
];
const review = { number: "04", title: "Knowledge Review", description: "Questions that build understanding.", href: "/institute/pharmacy/review", detail: "Start a review", showArrow: true };

export default function HomeLearnFeature() {
  // Preserve the owner’s fourth shortcut, using the same published glossary as the footer.
  const member = useMember();
  const dictionary = member?.authenticated && member.footerPath === "/"
    ? member.footerPreviewLinks?.find(link => link.label === "Medical Terminology" && link.href)
    : null;
  const fourthPath = dictionary ? {
    number: "04",
    title: dictionary.label,
    description: "Find medical terms and their definitions.",
    href: "/institute/medical-terminology/glossary",
  } : review;

  return (
    <section className="learn-editorial" aria-labelledby="home-learn-title">
      <div className="learn-editorial__inner">
        <header className="learn-editorial__intro">
          <p className="learn-editorial__brand">The Institute</p>
          <h2 id="home-learn-title">The study<br />of life.</h2>
        </header>
        <nav className="learn-editorial__collection" aria-label="Learning resources">
          {[...learningPaths, fourthPath].map((path) => <Link href={path.href} key={path.title} className="learn-editorial__path">
            <span className="learn-editorial__number" aria-hidden="true">{path.number}</span>
            <div><h3>{path.title}</h3><p>{path.description}</p></div>
            {path.showArrow && <span className="learn-editorial__arrow" aria-hidden="true">↗</span>}
          </Link>)}
        </nav>
      </div>
    </section>
  );
}

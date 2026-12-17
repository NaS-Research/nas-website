"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import "./navigation.css";
import SiteSearch from "./search/SiteSearch";
import { AccountDisclosure, WorkspaceAccountSlot } from "./member/WorkspaceAccount";
import { signOut } from "@/app/login/actions";
import { useMember } from "./member/MemberProvider";
import { researchTypeGroups } from "@/data/researchTaxonomy.mjs";

const primaryLinks = [
  { label: "Research", href: "/research" },
  { label: "Products", href: "/products" },
];
const researchDestinations = [
  { label: "Research areas", href: "/research/areas" },
  { label: "Research library", href: "/research" },
  ...Object.keys(researchTypeGroups).map(label => ({
    label,
    href: `/research?type=${encodeURIComponent(label)}`,
  })),
];

const instituteDestinations = [
  { label: "3D Studio", href: "/learn/anatomy" },
  { label: "Cumulative Review", href: "/learn/pharmacy/review", memberOnly: true },
  { label: "Drug Library", href: "/learn/pharmacy/drugs" },
  { label: "Learning Library", href: "/learn/library", memberOnly: true },
  { label: "Video Lessons", href: "/learn/watch" },
];

const aboutDestinations = [
  { label: "Our purpose", href: "/about" },
  { label: "Work with NaS", href: "/support" },
  { label: "Page directory", href: "/sitemap" },
];

function menuDestinations({ signedIn, instituteHref, previewLinks }) {
  const tools = instituteDestinations
    .filter(item => !item.memberOnly || signedIn)
    .concat(previewLinks)
    .sort((a, b) => a.label.localeCompare(b.label, "en"));

  return [
    { title: "Research", links: researchDestinations },
    {
      title: "Institute",
      links: [{ label: signedIn ? "Institute workspace" : "Institute home", href: instituteHref }, ...tools],
    },
    { title: "About NaS", links: aboutDestinations },
  ];
}

function isActivePath(pathname, href) {
  if (href === "/products") {
    return pathname === href;
  }

  if (href === "/research") {
    return pathname === href || (pathname.startsWith("/research/") && pathname !== "/products");
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar(props) {
  const pathname = usePathname();
  return pathname === "/nicole" ? null : <SiteNavbar {...props}/>;
}

function SiteNavbar({ authEnabled = false, passwordResetEnabled = false }) {
  const pathname = usePathname();
  const member = useMember();
  const signedIn = authEnabled && member?.authenticated === true;
  const showLogin = !authEnabled || member?.status === "guest";
  const instituteHref = signedIn ? "/account" : "/institute";
  const navigation = [...primaryLinks, { label: "Institute", href: instituteHref, institute: true }];
  const previewLinks = signedIn && member.footerPath === pathname ? member.footerPreviewLinks ?? [] : [];
  const menuSections = menuDestinations({ signedIn, instituteHref, previewLinks });
  const instituteActive = ["/institute", "/learn", "/workspace", "/account"].some(
    root => pathname === root || pathname.startsWith(root + "/")
  );
  function currentPage(item) {
    if (pathname === item.href) return "page";
    return (item.institute ? instituteActive : isActivePath(pathname, item.href)) ? "location" : undefined;
  }
  const headerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const isHome = pathname === "/";
  const isAccountPreview = pathname === "/account/preview";
  const [homeHeroVisible, setHomeHeroVisible] = useState(isHome);
  const [show, setShow] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const showHomeWordmark = isHome && homeHeroVisible;

  useEffect(() => {
    if (!isHome) {
      setHomeHeroVisible(false);
      return undefined;
    }

    const hero = document.querySelector(".home-mark-hero");
    if (!hero) {
      setHomeHeroVisible(false);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHomeHeroVisible(entry.isIntersecting && entry.intersectionRatio > 0.35);
      },
      { threshold: [0, 0.35, 0.7] },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    let lastY = window.scrollY;

    function onScroll() {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);

      if (pathname.startsWith("/research/")) {
        setShow(true);
      } else if (!menuOpen && !searchOpen) {
        if (currentY > lastY + 10 && currentY > 120) {
          setShow(false);
        } else if (currentY < lastY - 10) {
          setShow(true);
        }
      }

      lastY = currentY;
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen, searchOpen, pathname]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setShow(true);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event) {
      if (event.key === "Escape" && !event.defaultPrevented) { setMenuOpen(false); triggerRef.current?.focus(); }
      if (event.key === "Tab") {
        const links = [...headerRef.current.querySelectorAll('a[href],button,summary')].filter(el => el.getClientRects().length);
        const first = links[0], last = links[links.length-1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);


  return (
    <header ref={headerRef}
      className={`nas-navbar ${show || menuOpen || searchOpen ? "nas-navbar--visible" : "nas-navbar--hidden"} ${
        scrolled ? "nas-navbar--scrolled" : ""
      } ${menuOpen ? "nas-navbar--open" : ""}`}
    >
      <nav className="nas-navbar__inner" aria-label="Primary navigation">
        <Link href="/" aria-label="NaS home" className="nas-navbar__brand">
          <span
            aria-hidden="true"
            className={`nas-navbar__wordmark ${showHomeWordmark ? "nas-navbar__brand-layer--visible" : ""}`}
          >
            NaS
          </span>
          <Image
            src="/assets/images/NaSLogonbg.png"
            alt=""
            width={56}
            height={56}
            className={`nas-navbar__mark ${!showHomeWordmark ? "nas-navbar__brand-layer--visible" : ""}`}
            priority
          />
        </Link>

        <div className="nas-navbar__links">
          {navigation.map((item) => {
            const current = currentPage(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                prefetch={item.institute ? false : undefined}
                className={`nas-navbar__link ${current ? "nas-navbar__link--active" : ""}`}
                aria-current={current}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <button ref={searchTriggerRef} type="button" className="nas-nav-search" aria-label="Search NaS"
          aria-expanded={searchOpen} aria-haspopup="dialog" aria-controls="nas-site-search"
          onClick={() => {setMenuOpen(false);setSearchOpen(true);setShow(true);}}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
        </button>
        <div className="nas-navbar__actions">
          {signedIn && member.role === "admin" && <Link href="/account/admin" className="nas-nav-admin">Admin</Link>}
          {showLogin && !isAccountPreview && <Link href="/login" className="nas-nav-login">Log in</Link>}
          {isAccountPreview ? <WorkspaceAccountSlot /> : signedIn && (
            <AccountDisclosure initials={member.accountInitials} menuOpen={menuOpen}>
              {member.role === "admin" && <>
                <Link href="/account/admin">Admin activity ↗</Link>
                <Link href="/account/admin/modules">Module archive</Link>
              </>}
              {passwordResetEnabled && <Link href="/login?mode=reset">Reset password</Link>}
              <form action={signOut}><button type="submit">Log out</button></form>
            </AccountDisclosure>
          )}
          <button ref={triggerRef} type="button" className="nas-nav-toggle"
            aria-label="Menu"
            aria-expanded={menuOpen} aria-controls="nas-navigation-panel"
            onClick={() => { setMenuOpen(open => !open); setShow(true); }}>
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d={menuOpen ? "M3.5 3.5l9 9m0-9-9 9" : "M1.5 3.5h13m-13 4.5h13m-13 4.5h13"} />
            </svg>
          </button>
        </div>
      </nav>
      {searchOpen && <SiteSearch onClose={() => setSearchOpen(false)} returnFocusRef={searchTriggerRef} />}
      {menuOpen && <>
        <div className="nas-nav-backdrop" onClick={() => { setMenuOpen(false); triggerRef.current?.focus(); }} />
        <div id="nas-navigation-panel" className="nas-nav-panel">
          <nav aria-label="Explore NaS" onClick={event => { if(event.target.closest('a')) setMenuOpen(false); }}>
            <p className="nas-nav-eyebrow">Explore NaS</p>
            <div className="nas-nav-grid">
              {menuSections.map(({ title, links }) => (
                <section className="nas-nav-group" key={title}>
                  <h2>{title}</h2>
                  <ul>
                    {links.map(({ label, href }) => (
                      <li key={href}>
                        <Link href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </nav>
        </div>
      </>}
    </header>
  );
}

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

const quickLinkGroups = [
  {
    title: "Institute",
    links: [
      { label: "3D Studio", href: "/institute/3d-studio" },
      { label: "Learning Library", href: "/institute/library" },
      { label: "Drug Library", href: "/institute/drug-library" },
    ],
  },
  {
    title: "Research",
    links: [
      { label: "Research areas", href: "/research/areas" },
      { label: "Publications", href: "/research?type=Publications" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Work with NaS", href: "/support" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
];

function isActivePath(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar(props) {
  const pathname = usePathname();
  return pathname === "/nicole" ? null : <SiteNavbar {...props}/>;
}

function SiteNavbar({ authEnabled = false }) {
  const pathname = usePathname();
  const member = useMember();
  const signedIn = authEnabled && member?.authenticated === true;
  const showLogin = !authEnabled || member?.status === "guest";
  const navigation = [
    { label: "Research", href: "/research" },
    { label: "Institute", href: "/institute", institute: true },
    { label: "Products", href: "/products" },
  ];
  const instituteActive = isActivePath(pathname, "/institute");
  function currentPage(item) {
    if (pathname === item.href) return "page";
    return (item.institute ? instituteActive : isActivePath(pathname, item.href)) ? "location" : undefined;
  }
  const headerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const isHome = pathname === "/";
  const isResearch = isActivePath(pathname, "/research");
  const isProducts = isActivePath(pathname, "/products");
  const isInstitute = instituteActive;
  const isStudio = isActivePath(pathname, "/institute/3d-studio");
  const brandLabel = isStudio ? "3D Studio" : isInstitute ? "Institute" : isResearch ? "Research" : "";
  const sectionHeroSelector = isResearch
    ? ".research-index-header, .publication-hero"
    : isProducts ? ".products-opening"
    : isInstitute ? "[data-institute-hero], .institute-access, .workspace-nicole-hero"
    : null;
  const [accountOpen,setAccountOpen] = useState(false);
  const isAccountPreview = pathname === "/account/preview";
  const [homeHeroVisible, setHomeHeroVisible] = useState(isHome);
  const [show, setShow] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sectionAtTop, setSectionAtTop] = useState(Boolean(sectionHeroSelector));
  const showWordmark = (isHome && homeHeroVisible) || (sectionHeroSelector && sectionAtTop);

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

    // Immersive articles keep their hero pinned behind the reading surface.
    // Use distance to match the homepage's 35% remaining visibility.
    const sectionHero = sectionHeroSelector && document.querySelector(sectionHeroSelector);
    const isArticle = isResearch && Boolean(document.querySelector("[data-article-slug]"));
    function onScroll() {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);
      if (sectionHeroSelector) {
        const height = Math.min(sectionHero?.offsetHeight || 0, window.innerHeight);
        const threshold = height ? height * 0.65 : 24;
        setSectionAtTop(currentY < (isArticle ? Math.min(threshold, 120) : threshold));
      }

      if (isArticle) {
        // Accumulate small trackpad movements without reacting to tiny reversals.
        if (currentY <= 120 || menuOpen || searchOpen) {
          setShow(true);
        } else if (Math.abs(currentY - lastY) > 10) {
          setShow(currentY < lastY);
        } else {
          return;
        }
      } else if (pathname.startsWith("/research/")) {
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
    if (sectionHeroSelector) window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (sectionHeroSelector) window.removeEventListener("resize", onScroll);
    };
  }, [menuOpen, searchOpen, pathname, sectionHeroSelector, isResearch]);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
    setShow(true);
  }, [pathname]);

  useEffect(() => {
    if (!signedIn || !menuOpen) return undefined;
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeAtDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener('change', closeAtDesktop);
    closeAtDesktop();
    return () => desktop.removeEventListener('change', closeAtDesktop);
  }, [signedIn,menuOpen]);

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
      className={`nas-navbar ${signedIn ? "nas-navbar--signed-in" : ""} ${show || menuOpen || searchOpen || accountOpen ? "nas-navbar--visible" : "nas-navbar--hidden"} ${
        scrolled ? "nas-navbar--scrolled" : ""
      } ${menuOpen ? "nas-navbar--open" : ""}`}
    >
      <nav className="nas-navbar__inner" aria-label="Primary navigation">
        <Link
          href="/"
          aria-label={brandLabel ? `NaS ${brandLabel} home` : "NaS home"}
          className={brandLabel ? "nas-navbar__brand nas-navbar__brand--labeled" : "nas-navbar__brand"}
        >
          <span
            aria-hidden="true"
            className={`nas-navbar__wordmark ${showWordmark ? "nas-navbar__brand-layer--visible" : ""}`}
          >
            NaS{brandLabel && <span>{brandLabel}</span>}
          </span>
          <Image
            src="/assets/images/NaSLogonbg.png"
            alt=""
            width={56}
            height={56}
            className={`nas-navbar__mark ${!showWordmark ? "nas-navbar__brand-layer--visible" : ""}`}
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
          onClick={() => {setMenuOpen(false);setAccountOpen(false);setSearchOpen(true);setShow(true);}}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
        </button>
        <div className="nas-navbar__actions">
          {signedIn && member.role === "admin" && <Link href="/account/admin" className="nas-nav-admin">Admin</Link>}
          {showLogin && !isAccountPreview && <Link href="/login" className="nas-nav-login">Log in</Link>}
          {isAccountPreview ? <WorkspaceAccountSlot /> : signedIn && (
            <AccountDisclosure initials={member.accountInitials} open={accountOpen} onOpenChange={open => {
              setAccountOpen(open);
              if (open) { setMenuOpen(false); setSearchOpen(false); setShow(true); }
            }}>
              <Link href="/account" prefetch={false}>Account</Link>
              <Link href="/account#saved-items" prefetch={false}>Saved Items</Link>
              <Link href="/account#settings" prefetch={false}>Settings</Link>
              <form className="workspace-account__sign-out" action={signOut}><button type="submit">Sign out</button></form>
            </AccountDisclosure>
          )}
          <button ref={triggerRef} type="button" className="nas-nav-toggle"
            aria-label="Menu"
            aria-expanded={menuOpen} aria-controls="nas-navigation-panel"
            onClick={() => { setAccountOpen(false); setSearchOpen(false); setMenuOpen(open => !open); setShow(true); }}>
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
            <ul className="nas-menu-links nas-menu-links--mobile-sections">
              {navigation.map(item => (
                <li key={item.label}>
                  <Link href={item.href} prefetch={false} aria-current={currentPage(item)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {!signedIn && quickLinkGroups.map(({ title, links }) => (
              <div className="nas-menu-group" key={title}>
                <p className="nas-menu-label" id={`nas-menu-${title}`}>{title}</p>
                <ul className="nas-menu-links" aria-labelledby={`nas-menu-${title}`}>
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </>}
    </header>
  );
}

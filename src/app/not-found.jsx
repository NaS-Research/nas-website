import Link from "next/link";
import Footer from "@/components/Footer";
import styles from "./not-found.module.css";

// Next.js supplies noindex for this boundary. Clear the inherited index directives.
export const metadata = { robots: null };

// Match StudioViewport's seeded sky without bringing its WebGL renderer onto a 404.
// Group the faint background into paths so the shared error boundary stays small.
function Sky() {
  let seed = 97153;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const paths = ["", "", "", ""];
  for (let i = 0; i < 545; i++) {
    const light = random() ** 3.7;
    const group = random() < .11 ? 3 : light < .15 ? 0 : light < .58 ? 1 : 2;
    paths[group] += `M${Math.floor(random() * 1031)} ${Math.floor(random() * 863)}h0`;
  }
  return (
    <div className={styles.sky} aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          <pattern id="lost-stars" patternUnits="userSpaceOnUse" width="1031" height="863">
            {paths.map((d, i) => (
              <path key={i} d={d} strokeLinecap="round" fill="none"
                stroke={i === 3 ? "var(--nas-gold-light)" : "#dfe8ff"}
                strokeWidth={[1, 1.35, 1.7, 1.45][i]}
                opacity={[.28, .43, .54, .45][i]} />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lost-stars)" />
      </svg>
      {/* One five-second clock. Negative offsets distribute the peaks across the loop. */}
      {Array.from({ length: 80 }, (_, i) => (
        <span key={i} style={{
          left: `${(random() * 100).toFixed(2)}%`,
          top: `${(random() * 100).toFixed(2)}%`,
          "--peak": (.35 + random() * .65).toFixed(3),
          animationDelay: `-${(5 * random()).toFixed(3)}s`,
        }} />
      ))}
    </div>
  );
}

export default function NotFound() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="lost-heading">
        <Sky />
        <div className={`nas-shell ${styles.content}`}>
          <p className={styles.kicker}>404 · Lost in space</p>
          <h1 id="lost-heading">Page not found.</h1>
          <p className={styles.description}>This page may have moved. Return home or explore the latest research from NaS.</p>
          <nav aria-label="Page recovery" className={styles.links}>
            <Link href="/" prefetch={false}>Return home</Link>
            <Link href="/research" prefetch={false}>Explore research</Link>
          </nav>
        </div>
        <label className={styles.motion}>
          <input type="checkbox" aria-label="Pause starfield animation" />
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z" />
            <path d="M4 2l10 6-10 6Z" />
          </svg>
        </label>
      </section>
      <Footer />
    </div>
  );
}

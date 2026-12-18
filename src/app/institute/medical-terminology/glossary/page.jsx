import Link from "next/link";
import Footer from "@/components/Footer";
import terms from "@/app/learn/withdrawal-reflex/entries.json";
import lessons from "@/app/learn/withdrawal-reflex/lessons.json";
import { PATH, glossaryPath } from "@/app/learn/withdrawal-reflex/catalog.mjs";
import styles from "../terminology.module.css";
import css from "./glossary.module.css";
export const metadata = {
  title: "Medical Terminology | NaS Institute",
  alternates: {
    canonical: glossaryPath
  },
  robots: {
    index: false,
    follow: true
  }
};
const glossary = terms.filter(t => t.section === "Medical Terminology").sort((a, b) => a.term.localeCompare(b.term));
const lessonFor = t => lessons.find(l => l.terms.split("|").includes(t.term)) ?? lessons.find(l => JSON.stringify(l).toLowerCase().includes(t.term.toLowerCase()));
export default async function Glossary({
  searchParams
}) {
  const query = (await searchParams)?.q;
  const q = typeof query === "string" ? query.trim().slice(0, 100) : "";
  const needle = q.toLowerCase();
  const exact = glossary.find(t => t.term.toLowerCase() === needle);
  const results = exact ? [exact] : glossary.filter(t => (t.term + " " + t.definition).toLowerCase().includes(needle));
  return <><div className={styles.page}>
  <header className={styles.intro}>
    <Link href="/institute" className={styles.back}>‹ NaS Institute</Link>
    <h1>Medical Terminology</h1>
    <p className={styles.lede}>Neuroscience · The Withdrawal Reflex</p>
  </header>
  <form action={glossaryPath} className={css.form}>
    <input type="search" name="q" aria-label="Search medical terms" placeholder="Search medical terms" defaultValue={q} maxLength={100} />
    <button>Search</button>
  </form>
  <section className={css.results} aria-label="Medical terms">
   {q && <Link href={glossaryPath}>All {glossary.length} terms</Link>}
   {!results.length && <p>No matching terms. Try a shorter word.</p>}
   {results.map(t => {
          const lesson = lessonFor(t);
          return <article key={t.id}>
      <h2>{t.term[0].toUpperCase() + t.term.slice(1)}</h2>
      <p>{t.definition}</p>
      {t.entry && <Link href={t.entry}>Read the full entry →</Link>}
      <Link href={lesson ? PATH + "#" + lesson.key : PATH}>Study {lesson?.title ?? "The Withdrawal Reflex"} →</Link>
     </article>;
        })}
  </section>
 </div><Footer /></>;
}

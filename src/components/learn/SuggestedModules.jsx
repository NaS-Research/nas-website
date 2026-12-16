import Image from "next/image";
import Link from "next/link";
import "../research/related-research.css";
import styles from "./suggested-modules.module.css";

export default function SuggestedModules({ modules }) {
  if (!modules.length) return null;

  return (
    <section className="nas-shell related-research" aria-labelledby="suggested-modules-title">
      <div className="related-research__header">
        <h2 id="suggested-modules-title">Suggested modules</h2>
      </div>
      <div className="related-research__grid">
        {modules.map(({ title, href, description, subject, detail, cover }) => (
          <Link className="related-research__card" href={href} key={href}>
            {cover && (
              <div className={`related-research__art ${styles.cover}`}>
                <Image src={cover.src} width={cover.width} height={cover.height} alt=""
                  sizes="(max-width: 767px) 90vw, (max-width: 1400px) 30vw, 400px"/>
              </div>
            )}
            {subject && <p className="related-research__area">{subject}</p>}
            <h3>{title}</h3>
            {description && <p className={styles.description}>{description}</p>}
            {detail && <div className="related-research__meta">{detail}</div>}
          </Link>
        ))}
      </div>
    </section>
  );
}

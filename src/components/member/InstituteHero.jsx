import Image from 'next/image';
import Link from 'next/link';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import styles from './InstituteHero.module.css';

export default function InstituteHero() {
  return (
    <section data-institute-hero="" className={styles.hero} aria-labelledby="institute-hero-title">
      <div className={styles.stage}>
        <div className={styles.intro}>
          <p className={styles.kicker}>NaS Institute</p>
          <h1 id="institute-hero-title">See how <span><em>life</em> works.</span></h1>
          <p className={styles.description}>Explore the human body through 3D models, films and guided lessons.</p>
          <div className={styles.actions}>
            <Link href={instituteSignInHref('/institute', 'signup')}>Create an account</Link>
            <Link href={instituteSignInHref('/institute')}>Sign in</Link>
          </div>
        </div>
        <figure className={styles.specimen}>
          <Image className={styles.art} src="/research/cortex/visuals/cortex-brain-v2.webp"
            alt="Side view of the ridges and folds of the cerebral cortex"
            width={1672} height={941} unoptimized loading="eager" fetchPriority="high"/>
          <figcaption>
            <Link href="/institute/3d-studio?model=brain" prefetch={false}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 1.75 21 7v10l-9 5.25L3 17V7zM3 7l9 5.25L21 7M12 12.25v10"/>
              </svg>
              Explore the brain in 3D
            </Link>
            <a href="/research/cortex/visuals/brain-attribution-v2.txt"
              aria-label="Image credits for the cerebral cortex by NaS Research, Z-Anatomy and BodyParts3D, CC BY-SA 4.0">Image credits</a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

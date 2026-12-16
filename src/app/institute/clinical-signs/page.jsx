import Link from 'next/link';
import { notFound } from 'next/navigation';
import { authClient } from '@/lib/auth/server';
import { authReady } from '@/lib/auth/config.mjs';
import { isTerminologyOwner } from '@/lib/ownerTerminology.mjs';
import NystagmusStudy from './NystagmusStudy';
import styles from './study.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = {
  title: 'NaS Institute',
  robots: { index: false, follow: false, nocache: true },
};

async function hasPreviewAccess() {
  if (!authReady()) return false;
  try {
    const client = await authClient();
    const { data, error } = await client.auth.getUser();
    return !error && isTerminologyOwner(data?.user);
  } catch {
    return false;
  }
}

export default async function ClinicalSignsPage() {
  if (!(await hasPreviewAccess())) notFound();

  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link className={styles.back} href="/institute">
            <span aria-hidden="true">‹</span> NaS Institute
          </Link>
          <p className={styles.eyebrow}>NaS Clinical Signs</p>
          <h1>Nystagmus</h1>
          <p className={styles.lede}>Compare a steady gaze with two patterns of involuntary eye movement.</p>
        </header>
        <NystagmusStudy />
        <footer className={styles.footer}>
          <p>Educational illustration. Not recorded patient data or a diagnostic tool.</p>
          <p>Sources: <a href="https://www.aao.org/eye-health/diseases/what-is-nystagmus" rel="noreferrer">American Academy of Ophthalmology</a> · <a href="https://eyewiki.aao.org/Nystagmus" rel="noreferrer">EyeWiki</a></p>
        </footer>
      </div>
    </div>
  );
}

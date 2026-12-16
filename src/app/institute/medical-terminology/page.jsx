import Link from 'next/link';
import { notFound } from 'next/navigation';
import { authClient } from '@/lib/auth/server';
import { authReady } from '@/lib/auth/config.mjs';
import { loadOwnerTerminology } from '@/lib/ownerTerminology.server';
import Footer from '@/components/Footer';
import TerminologyExplorer from './TerminologyExplorer';
import styles from './terminology.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = {title:'NaS Institute',robots:{index:false,follow:false,nocache:true}};

export default async function MedicalTerminologyPage() {
  if (!authReady()) notFound();
  const data = await loadOwnerTerminology(authClient);
  if (!data) notFound();
  return <>
    <div className={styles.page}>
      <header className={styles.intro}>
        <Link className={styles.back} href="/institute">← NaS Institute</Link>
        <p className={styles.eyebrow}>NaS INSTITUTE · LEARNING TOOLS</p>
        <h1>Medical terminology</h1>
        <p className={styles.lede}>Break a word into parts. Learn what it means, how to say it, and how to recognize it next time.</p>
      </header>
      <TerminologyExplorer {...data} />
    </div>
    <Footer />
  </>;
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { authClient } from '@/lib/auth/server';
import { authReady } from '@/lib/auth/config.mjs';
import { loadOwnerTerminology } from '@/lib/ownerTerminology.server';
import { terminologyVisit } from '@/lib/terminologyVisit.mjs';
import Footer from '@/components/Footer';
import TerminologyExplorer from './TerminologyExplorer';
import styles from './terminology.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = {title:'NaS Institute',robots:{index:false,follow:false,nocache:true}};

export default async function MedicalTerminologyPage({searchParams}) {
  if (!authReady()) notFound();
  const data = await loadOwnerTerminology(authClient);
  if (!data) notFound();
  const visit = terminologyVisit(data.terms, await searchParams);
  return <>
    <div className={styles.page}>
      <header className={styles.intro}>
        <Link className={styles.back} href="/institute">‹ NaS Institute</Link>
        <h1>Medical terminology</h1>
        <p className={styles.lede}>A dictionary for the language of medicine.</p>
      </header>
      <TerminologyExplorer key={visit.key} {...data} initialSelection={visit.selected} initialQuery={visit.query} />
    </div>
    <Footer />
  </>;
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { queueSession } from '@/lib/clinical-relations/server';
import { loadOwnerTerminology } from '@/lib/ownerTerminology.server';
import { terminologyVisit } from '@/lib/terminologyVisit.mjs';
import Footer from '@/components/Footer';
import TerminologyExplorer from '@/app/institute/medical-terminology/TerminologyExplorer';
import styles from '@/app/institute/medical-terminology/terminology.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = {title:'Medical Terminology | NaS Admin',robots:{index:false,follow:false,nocache:true}};

export default async function MedicalTerminologyPage({searchParams}) {
  const session = await queueSession();
  if (!session) notFound();
  const data = await loadOwnerTerminology(async()=>session.client);
  if (!data) notFound();
  const visit = terminologyVisit(data.terms, await searchParams);
  return <>
    <div className={styles.page}>
      <header className={styles.intro}>
        <Link className={styles.back} href="/account/admin#library">‹ Library work</Link>
        <h1>Medical terminology</h1>
        <p className={styles.lede}>Private dictionary and pronunciation review.</p>
      </header>
      <TerminologyExplorer key={visit.key} {...data} initialSelection={visit.selected} initialQuery={visit.query} />
    </div>
    <Footer />
  </>;
}

import Link from 'next/link';

export default function InstituteTerminologySection() {
 return (
  <section className="workspace-terminology" aria-labelledby="workspace-terminology-heading">
   <div>
    <h2 id="workspace-terminology-heading">Medical Terminology</h2>
    <p>Look up medical terms, hear how they’re pronounced, and practice what you learn.</p>
   </div>
   <Link className="workspace-studio-entry__link" href="/institute/medical-terminology" prefetch={false}>
    Explore Medical Terminology
   </Link>
  </section>
 );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { adminSession } from "@/lib/auth/admin";
import { pharmacyModules } from "@/data/pharmacyModules";

export const dynamic = "force-dynamic";
export const metadata = { title: "Module archive | NaS Admin", robots: { index: false, follow: false } };

export default async function ModuleArchive() {
  const { isAdmin } = await adminSession();
  if (!isAdmin) notFound();

  return <div className="nas-page learning-catalog-page">
    <header className="learning-index-hero">
      <div className="nas-shell">
        <Link href="/account/admin" className="learning-back">← Admin</Link>
        <h1>Module archive</h1>
        <p>Legacy pharmacy modules awaiting redesign. {pharmacyModules.length} modules.</p>
      </div>
    </header>
    <section className="nas-shell learning-library" aria-label="Archived modules">
      <div className="learning-results">
        {pharmacyModules.map(module => <Link className="learning-result" key={module.slug}
          href={`/institute/pharmacy/modules/${module.slug}`} prefetch={false}>
          <div className="learning-result__body"><h2>{module.title}</h2></div>
          <div className="learning-result__details"><span>{module.submodules.length} lessons</span></div>
        </Link>)}
      </div>
    </section>
  </div>;
}

import Link from "next/link";
import DrugLibrary from "@/components/learn/DrugLibrary";
import Footer from "@/components/Footer";
import styles from "@/components/learn/DrugLibraryPagination.module.css";

export default function DrugLibraryView({ guestPreview = false } = {}) {
  return (
    <div className={`nas-page drug-library-page ${styles.page}`}>
      <div data-page-main className="nas-shell">
        <Link href={guestPreview ? "/institute" : "/learn"} className="learning-back drug-library-back">{guestPreview ? "← NaS Institute" : "← NaS Learn"}</Link>
        <DrugLibrary guestPreview={guestPreview} />
      </div>
      <Footer />
    </div>
  );
}

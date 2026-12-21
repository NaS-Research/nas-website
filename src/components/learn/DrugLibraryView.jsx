import Link from "next/link";
import DrugLibrary from "@/components/learn/DrugLibrary";
import { insulinGlargine } from "@/data/drugMonographs/insulin-glargine";
import Footer from "@/components/Footer";
import styles from "@/components/learn/DrugLibraryPagination.module.css";

// Pass only the reviewed search names to the catalog, keeping the full
// product monograph on the server and separate from pictured products.
const profileAliases = {
  [insulinGlargine.slug]: insulinGlargine.synonym,
  "potassium-chloride": "KCl Klor-Con 10 Klor Con 10",
};

export default function DrugLibraryView({ guestPreview = false } = {}) {
  return (
    <div className={`nas-page drug-library-page ${styles.page}`}>
      <div data-page-main className="nas-shell">
        <Link href={guestPreview ? "/institute" : "/learn"} className="learning-back drug-library-back">{guestPreview ? "← NaS Institute" : "← NaS Learn"}</Link>
        <DrugLibrary guestPreview={guestPreview} profileAliases={profileAliases} />
      </div>
      <Footer />
    </div>
  );
}

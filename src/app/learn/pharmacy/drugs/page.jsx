import DrugLibraryView from "@/components/learn/DrugLibraryView";

export const metadata = {
  title: "Drug Library | NaS Learn",
  description: "Browse medication profiles alphabetically, filter by therapeutic class, and search current RxNorm medication concepts.",
  alternates: { canonical: "/learn/pharmacy/drugs" },
    openGraph: { url: "/learn/pharmacy/drugs", siteName: "NaS Research", type: "website", images: [{ url: "/nas-logo-share-v1.png", width: 1200, height: 630, alt: "NaS Research" }] },
};

export default function DrugLibraryPage() {
  return <DrugLibraryView />;
}

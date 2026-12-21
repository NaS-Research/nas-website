import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {releasedNarration} from "./releasedNarration";
import {memberClient} from "./access";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import Worksheet from "./Worksheet";
import {entry} from "./catalog.mjs";

export const metadata = completePageMetadata({
  title: entry.title + " | NaS Institute",
  description: entry.description,
  alternates: {canonical: entry.href},
  openGraph: {url: entry.href, images: [{url: entry.cover.src, width: entry.cover.width, height: entry.cover.height,
    alt: "A paper ticket roll on a lab desk"}]},
});

export default async function Page() {
  const client=await memberClient();
  return <Worksheet transcripts={await releasedNarration(client)}><PublishedReferences from="module:milliequivalents"/></Worksheet>;
}

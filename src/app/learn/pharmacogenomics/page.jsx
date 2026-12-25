import {memberClient} from "./access";
import {releasedNarration} from "./releasedNarration";
import {notFound} from "next/navigation";
import {completePageMetadata} from "@/lib/pageMetadata.mjs";
import {entry} from "./catalog.mjs";
import {film} from "./film.mjs";
import Worksheet from "./Worksheet";

// The parent Learn layout enforces sign-in for every lesson.
export const metadata = film ? completePageMetadata({
  title:entry.title+" | NaS Institute", description:entry.description,
  alternates:{canonical:entry.href},
  openGraph:{url:entry.href,images:[{url:entry.cover.src,width:900,height:900,alt:"DNA report in a teal folio"}]}
}) : {robots:{index:false,follow:false}};

export default async function Page(){
  if (!film) notFound();
  const client=await memberClient();
  if(!client) notFound();
  return <Worksheet transcripts={await releasedNarration(client)}/>;
}

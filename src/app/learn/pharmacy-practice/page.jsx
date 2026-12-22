import {releasedNarration} from "./releasedNarration";
import {notFound} from "next/navigation";
import {memberClient} from "./access";
import {entry} from "./catalog.mjs";
import Worksheet from "./Worksheet";

export const metadata={title:entry.title+" | NaS Institute",description:entry.description,robots:{index:false,follow:false}};

export default async function PharmacyPractice(){
  const client=await memberClient();
  if(!client) notFound();
  return <Worksheet transcripts={await releasedNarration(client)}/>;
}

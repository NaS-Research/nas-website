import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {notFound} from "next/navigation";
import {memberClient} from "./access";
import Worksheet from "./Worksheet";
import transcripts from "./narration.json";
export const metadata={title:"Insulin and Glucose Regulation | NaS Institute",robots:{index:false,follow:false}};
export default async function Page(){
 if(!await memberClient())notFound();
 return <Worksheet transcripts={transcripts}><PublishedReferences from="module:insulin"/></Worksheet>;
}

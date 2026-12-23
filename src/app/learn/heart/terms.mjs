import {PATH,sections} from "./catalog.mjs";
import {glossary,lessons} from "./course.mjs";

// A separate, source-backed section of the student directory. No owner records.
export function termHref(term){
  return "/institute/medical-terminology/glossary?module=heart"+(term?"&q="+encodeURIComponent(term):"");
}
export const heartWords=sections.flatMap((key,i)=>glossary[key].map(([term,definition])=>({
  id:"heart-"+term.toLowerCase().replaceAll(" ","-"),term,definition,
  lessonHref:PATH+"#"+key,lessonTitle:lessons[i].title
}))).sort((a,b)=>a.term.localeCompare(b.term));

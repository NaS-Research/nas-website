import Link from 'next/link';
import {notFound} from 'next/navigation';
import {conditions, getCondition, conditionHref, libraryPath} from '../catalog.mjs';

export function generateStaticParams() { return conditions.map(({slug})=>({slug})); }
export async function generateMetadata({params}) {
 const {slug}=await params;
 const item=getCondition(slug);
 if(!item) notFound();
 return {title:item.name+' | Conditions Library | NaS Institute',description:item.summary,alternates:{canonical:conditionHref(slug)},robots:{index:false,follow:true}};
}
export default async function ConditionPage({params}) {
 const item=getCondition((await params).slug);
 if(!item) notFound();
 return <article className="nas-conditions__detail">
   <Link href={libraryPath}>Conditions Library</Link>
   <header className="nas-conditions__intro">
     <p className="nas-conditions__eyebrow">{item.category}</p>
     <h1>{item.name}</h1>
     <p>{item.summary}</p>
   </header>
   {item.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
   <section><h2>Related clinical signs</h2><ul>{item.signs.map(sign=><li key={sign.href}>
     <Link href={sign.href}>{sign.title}</Link><span>{sign.context}</span>
   </li>)}</ul></section>
   <details><summary>Clinical sources</summary><ul>{item.sources.map(source=><li key={source.href}><a href={source.href}>{source.title}</a></li>)}</ul></details>
 </article>;
}

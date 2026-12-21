import '../condition-artwork.css';
import ClinicalText from '@/components/clinical-library/ClinicalText';
import {studioLinks} from '@/components/clinical-library/clinicalTerms.mjs';
import Image from 'next/image';
import MoreConditions from '../MoreConditions';
import {heartStudy} from '../artwork.mjs';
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
 const annotate=(text,passage)=>item.slug==='heart-failure' && passage ? <ClinicalText text={text} passage={passage}/> : text;
 return <>
 <article className="nas-conditions__detail" data-condition={item.slug}>
   <Link href={libraryPath}>Conditions Library</Link>
   <div className="nas-conditions__opening">
    <header className="nas-conditions__intro">
     <p className="nas-conditions__eyebrow">{item.category}</p>
     <h1>{item.name}</h1>
     <p>{annotate(item.overview ?? item.summary,'overview')}</p>
    </header>
    {item.slug === 'heart-failure' && <figure className="nas-conditions__heart">
      <Image src={heartStudy} width={1560} height={1248} unoptimized loading="eager"
        alt="Cutaway of the heart showing the upper and lower chambers and the valves between them."/>
      <figcaption><a href={studioLinks.heart}>Heart anatomy · Cutaway view</a></figcaption>
    </figure>}
   </div>
   {item.comparison && <section className="nas-conditions__comparison" aria-label={item.comparisonLabel ?? 'Thyroid conditions compared'}>
     {item.comparison.map(({name,pattern,body})=><div key={name}>
       <p className="nas-conditions__eyebrow">{pattern}</p>
       <h2>{annotate(name,pattern)}</h2>
       <p>{annotate(body,pattern==='HFrEF'?'chamber':null)}</p>
     </div>)}
   </section>}
   {item.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{annotate(section.body,section.heading)}</p></section>)}
   <section><h2>Related clinical signs</h2><ul>{item.signs.map(sign=><li key={sign.href ?? sign.title}>
     {sign.href ? <Link href={sign.href}>{sign.title}</Link> : <strong>{sign.title}</strong>}<span>{sign.context}</span>
   </li>)}</ul>
     {item.association && <p className="nas-conditions__association">
       <Link href={item.association.href}>{item.association.title}</Link>
       <span>{item.association.context}</span>
     </p>}
   </section>
   {item.medications?.length > 0 && <section>
     <h2>Medication context</h2>
     <ul>{item.medications.map(({href,title,context})=><li key={href}>
       <Link href={href} prefetch={false}>{title}</Link><span>{annotate(context,title.toLowerCase())}</span>
     </li>)}</ul>
   </section>}
   <details><summary>Clinical sources</summary><ul>{item.sources.map(source=><li key={source.href}><a href={source.href}>{source.title}</a></li>)}</ul></details>
 </article>
 <MoreConditions current={item.slug}/>
 </>;
}

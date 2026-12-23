import PublishedReferences from '@/components/clinical-library/PublishedReferences';
import {libraryRelations,signTarget} from '@/lib/clinical-relations/server';
import '../condition-artwork.css';
import ClinicalText from '@/components/clinical-library/ClinicalText';
import {contextualParts} from '@/components/clinical-library/ContextualText';
import {studioLinks} from '@/components/clinical-library/clinicalTerms.mjs';
import Image from 'next/image';
import MoreConditions from '../MoreConditions';
import {conditionCover,heartStudy} from '../artwork.mjs';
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
 const from='condition:'+item.slug;
 const graph=libraryRelations();
 const target=sign=>graph.href(from,sign.kind ?? 'sign',signTarget(sign));
 const association=item.association && target(item.association);
 const current=[...item.signs.map(target),association].filter(Boolean);
 const annotate=(text,passage)=>{
   if (!passage) return text;
   const showDefinitions=passage==='thyroid-underactive' || ['heart-failure','hypocalcemia','hypoglycemia'].includes(item.slug);
   return contextualParts(text,from+':'+passage).map((part,index)=>part.href
     ? <Link key={index} className="contextual-reference" href={part.href} prefetch={false}>{part.text}</Link>
     : showDefinitions ? <ClinicalText key={index} text={part.text} passage={passage}/> : part.text);
 };
 return <>
 <article className="nas-conditions__detail" data-condition={item.slug}>
   <Link href={libraryPath}>Conditions Library</Link>
   <div className="nas-conditions__opening">
    <header className="nas-conditions__intro">
     <p className="nas-conditions__eyebrow">{item.category}</p>
     <h1>{item.name}</h1>
     <p>{annotate(item.overview ?? item.summary,item.overviewPassage ?? (item.slug==='hypocalcemia'?'calcium-overview':'overview'))}</p>
    </header>
    {item.slug === 'hypoglycemia' && <figure className="nas-conditions__calcium">
      <Image src={conditionCover(item.slug)} width={1440} height={1080} unoptimized loading="eager"
        alt="A ring-shaped glucose molecule with red blood cells in the background."/>
      <figcaption>Glucose circulates in the blood. The molecule is enlarged for clarity.</figcaption>
    </figure>}
    {item.slug === 'hypocalcemia' && <figure className="nas-conditions__calcium">
      <Image src={conditionCover(item.slug)} width={1448} height={1086} unoptimized loading="eager"
        alt="Teal calcium ions in the fluid around a molecule of albumin, with red blood cells in the background."/>
      <figcaption>Free calcium ions in teal surround albumin, a protein that can bind calcium. The ions are enlarged for clarity.</figcaption>
    </figure>}
    {item.slug === 'heart-failure' && <figure className="nas-conditions__heart">
      <Image src={heartStudy} width={1560} height={1248} unoptimized loading="eager"
        alt="Cutaway of the heart showing the upper and lower chambers and the valves between them."/>
      <figcaption><a href={studioLinks.heart}>Heart anatomy · Cutaway view</a></figcaption>
    </figure>}
   </div>
   {item.comparison && <section className="nas-conditions__comparison" aria-label={item.comparisonLabel ?? 'Thyroid conditions compared'}>
     {item.comparison.map(({name,pattern,body,passage})=><div key={name}>
       <p className="nas-conditions__eyebrow">{pattern}</p>
       <h2>{annotate(name,pattern)}</h2>
       <p>{annotate(body,passage ?? (pattern==='HFrEF'?'chamber':null))}</p>
     </div>)}
   </section>}
   {item.intervals && <section className="nas-conditions__ranges">
     <h2>Serum calcium reference ranges</h2>
     <p>These examples come from Mayo Clinic Laboratories. Ranges vary with age, specimen and test method. Use the interval on the lab report.</p>
     <table>
       <caption>Serum calcium by test and age</caption>
       <thead><tr><th scope="col">Test and age</th><th scope="col">mg/dL</th><th scope="col">mmol/L</th></tr></thead>
       <tbody>{item.intervals.map(row=><tr key={row.test+row.age}>
         <th scope="row">{row.test}<span>{row.age}</span></th><td>{row.mg}</td><td>{row.mmol}</td>
       </tr>)}</tbody>
     </table>
     <p>Mayo adjusts this ionized calcium result to pH 7.40. Values in mmol/L are approximate. A result outside the reference range needs clinical interpretation.</p>
   </section>}
   {item.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{annotate(section.body,section.heading)}</p></section>)}
   <section><h2>Related clinical signs</h2><ul>{item.signs.map(sign=><li key={sign.href ?? sign.title}>
     {target(sign) ? <Link href={target(sign)}>{sign.title}</Link> : <strong>{sign.title}</strong>}<span>{sign.context}</span>
   </li>)}</ul>
     {item.association && <p className="nas-conditions__association">
       {association ? <Link href={association}>{item.association.title}</Link> : <span>{item.association.title}</span>}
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
 <PublishedReferences from={from} exclude={current}/>
 <MoreConditions current={item.slug}/>
 </>;
}

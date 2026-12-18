import Link from 'next/link';
import {libraryPath, conditionHref, searchConditions} from './catalog.mjs';

export const metadata={title:'Conditions Library | NaS Institute',description:'Browse source-backed educational entries and see how conditions relate to clinical signs.',alternates:{canonical:libraryPath},robots:{index:false,follow:true}};

export default async function ConditionsLibrary({searchParams}) {
 const params=await searchParams;
 const q=(typeof params?.q==='string' ? params.q : '').trim().slice(0,100);
 const results=searchConditions(q);
 return <>
   <header className="nas-conditions__intro">
     <p className="nas-conditions__eyebrow">NaS Institute</p>
     <h1>Conditions Library</h1>
     <p>Learn what a condition is and how it can relate to the signs you see.</p>
   </header>
   <form className="nas-conditions__search" action={libraryPath} method="get">
     <label htmlFor="conditions-query">Search conditions</label>
     <div><input id="conditions-query" name="q" type="search" placeholder="Try thyroid or viral illness" defaultValue={q} maxLength={100}/><button type="submit">Search</button></div>
   </form>
   <section aria-label="Conditions">
     <p className="nas-conditions__count">{!results.length&&q.toLowerCase()==='thermal burn'?'From the Learning Library':<>{results.length} {results.length===1?'condition':'conditions'}{q?' found':''}</>}{q && <Link href={libraryPath}>Clear search</Link>}</p>
     {results.length ? <ul className="nas-conditions__list">{results.map(item=><li key={item.slug}>
       <Link href={conditionHref(item.slug)}>
         <span>{item.category}</span>
         <h2>{item.name}</h2>
         <p>{item.summary}</p>
       </Link>
     </li>)}</ul> : q.toLowerCase()==='thermal burn' ? <article>
       <h2>Thermal burn</h2>
       <p>Heat can injure tissue. A person can also pull away before an injury occurs, so the movement alone cannot establish a burn.</p>
       <Link className="nas-text-link" href="/learn/withdrawal-reflex#detection">Study heat detection in The Withdrawal Reflex →</Link>
     </article> : <p>No matching conditions. Try a different name or search term.</p>}
   </section>
 </>;
}

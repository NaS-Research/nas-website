import ConditionsDirectory from './ConditionsDirectory';
import {readFilters} from './filters.mjs';
import {libraryPath} from './catalog.mjs';
import './condition-artwork.css';

export const metadata={title:'Conditions Library | NaS Institute',description:'Browse source-backed educational entries and see how conditions relate to clinical signs.',alternates:{canonical:libraryPath},robots:{index:false,follow:true}};

export default async function ConditionsLibrary({searchParams}) {
 const params=await searchParams;
 return <>
   <header className="nas-conditions__intro">
     <p className="nas-conditions__eyebrow">NaS Institute</p>
     <h1>Conditions Library</h1>
     <p>Learn what a condition is and how it can relate to the signs you see.</p>
   </header>
   <ConditionsDirectory initial={readFilters(params)}/>
 </>;
}

import {contextualHref,contextualSegments} from '@/lib/clinical-relations/contextual-links.mjs';
import {conditions} from '@/app/institute/conditions-library/catalog.mjs';
import {findClinicalExamples} from '@/app/institute/clinical-signs/public-study/directory.mjs';
import terms from '@/app/learn/withdrawal-reflex/entries.json';
import Link from 'next/link';
import './contextual-reference.css';

const publicTerms = {conditions,signs:findClinicalExamples('',{}),terms,drugs:[]};

export function contextualParts(text,passage,used,drugs=publicTerms.drugs,passages) {
  return contextualSegments(text,passage,(kind,id)=>contextualHref(kind,id,{...publicTerms,drugs}),used,passages);
}

export default function ContextualText({parts}) {
  return parts.map(({text,href},index)=>href
    ? <Link key={index} className="contextual-reference" href={href} prefetch={false}>{text}</Link>
    : text);
}

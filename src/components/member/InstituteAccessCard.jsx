import Link from 'next/link';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import './institute-access-card.css';

export default function InstituteAccessCard({title, eyebrow, next, children, back, showActions = true}) {
 return <div className="nas-shell institute-access">
  <div className="institute-access__card">
   {eyebrow && <p className="institute-access__eyebrow">{eyebrow}</p>}
   <h1>{title}</h1>
   <p className="institute-access__description">{children}</p>
   {showActions && <div className="institute-access__actions">
    <Link href={instituteSignInHref(next, 'signup')}>Create an account <span aria-hidden="true">→</span></Link>
    <Link href={instituteSignInHref(next)}>Sign in</Link>
   </div>}
   {back && <Link className="institute-access__back" href={back.href}>{back.label}</Link>}
  </div>
 </div>;
}

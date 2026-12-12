'use client';

import Link from 'next/link';
import { useMember } from '@/components/member/MemberProvider';

export default function InstituteLibraryAccountLink({ authEnabled }) {
 const member = useMember();
 const signedIn = member?.authenticated === true;
 if (!authEnabled || (!signedIn && member?.status !== 'guest')) return null;
 return <Link href={signedIn ? "/account?tab=in-progress" : "/login"} className="learning-primary-link institute-library-account-link">
  {signedIn ? "Open My Learning" : "Log in to save your progress"} <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor">
   <path d="M3.5 12.5l9-9m-7 0h7v7" />
  </svg>
 </Link>;
}

'use client';

import Link from 'next/link';
import { useMember } from '@/components/member/MemberProvider';

export default function InstituteLibrarySignIn({ authEnabled }) {
 const member = useMember();
 if (authEnabled && member?.status !== 'guest') return null;
 return <Link href="/login" className="learning-primary-link institute-library-sign-in">
  Log in to save your progress <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor">
   <path d="M3.5 12.5l9-9m-7 0h7v7" />
  </svg>
 </Link>;
}

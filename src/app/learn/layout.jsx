import { redirect } from 'next/navigation';
import { instituteMember } from '@/lib/auth/institute-member';
import { instituteSignInHref } from '@/lib/auth/institute-access.mjs';

export default async function LearnLayout({ children }) {
  if (!await instituteMember()) redirect(instituteSignInHref('/institute/library'));
  return children;
}

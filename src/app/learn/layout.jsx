import { redirect } from 'next/navigation';
import { authReady } from '@/lib/auth/config.mjs';
import { authClient } from '@/lib/auth/server';
import { instituteSignInHref } from '@/lib/auth/institute-access.mjs';

export default async function LearnLayout({ children }) {
  let user = null;
  if (authReady()) {
    const client = await authClient();
    const { data, error } = await client.auth.getUser();
    user = !error && data?.user?.id && !data.user.is_anonymous ? data.user : null;
  }
  if (!user) redirect(instituteSignInHref('/learn/library'));
  return children;
}

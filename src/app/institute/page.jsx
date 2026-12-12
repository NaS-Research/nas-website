import { redirect } from 'next/navigation';
import { authReady } from '@/lib/auth/config.mjs';
import { authClient } from '@/lib/auth/server';

export const dynamic = 'force-dynamic';

export default async function InstituteEntry() {
 if (authReady()) {
  const client = await authClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (!error && user) redirect('/account');
 }
 redirect('/learn/library');
}

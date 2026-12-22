import 'server-only';
import {authReady} from './config.mjs';
import {authClient} from './server';

export async function instituteMemberSession() {
  if (!authReady()) return null;
  const client = await authClient();
  const {data, error} = await client.auth.getUser();
  return !error && data?.user?.id && !data.user.is_anonymous ? {client,user:data.user} : null;
}

export async function instituteMember() {
  return (await instituteMemberSession())?.user ?? null;
}

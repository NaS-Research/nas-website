import "server-only";
import {authClient} from "@/lib/auth/server";
import {authReady} from "@/lib/auth/config.mjs";

export async function memberClient(){
  if (!authReady()) return null;
  const client = await authClient();
  const {data, error} = await client.auth.getUser();
  return !error && data?.user?.id && !data.user.is_anonymous ? client : null;
}

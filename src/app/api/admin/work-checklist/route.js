import {NextResponse} from 'next/server';
import {adminSession} from '@/lib/auth/admin';
import {isTerminologyOwner} from '@/lib/ownerTerminology.mjs';
import {chicagoDay,validDay} from '@/lib/admin/work-checklist.mjs';
export const dynamic = 'force-dynamic';
const reply = (body,status=200) => NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});

export async function GET(request) {
  const session = await adminSession();
  if (!session.user) return reply({error:'Sign in to continue.'},401);
  if (!session.isAdmin || !isTerminologyOwner(session.user)) return reply({error:'Administrator access required.'},403);
  const day = new URL(request.url).searchParams.get('date');
  if (!validDay(day) || day > chicagoDay(Date.now())) return reply({error:'Invalid work date.'},400);
  const [report,history] = await Promise.all([
    session.client.from('nas_owner_work_days').select('records').eq('day',day).maybeSingle(),
    session.client.from('nas_owner_work_days').select('day').order('day',{ascending:false}).limit(90)
  ]);
  if (report.error || history.error) return reply({error:'Work history is temporarily unavailable.'},503);
  return reply({date:day,records:Object.values(report.data?.records ?? {}),dates:history.data.map(row=>row.day)});
}

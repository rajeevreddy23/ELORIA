import { HttpError, route } from '@/lib/http';
import { tx } from '@/lib/db';
import { apiUser } from '@/lib/auth';
import { makeRef } from '@/lib/booking';
/** 200 points become a personal ₹200 code. The profile row is locked so points cannot be spent twice. */
export const POST = route(async () => {
  const u = await apiUser();
  return tx(async t => {
    await t('select 1 from profiles where id=$1 for update', [u.id]);
    const [{ n }] = await t('select coalesce(sum(points),0)::int as n from loyalty_ledger where profile_id=$1', [u.id]);
    if (n < 200) throw new HttpError(400, `You need 200 points. You have ${n}.`);
    const code = makeRef('ROSE').replace('-', '');
    await t(`insert into loyalty_ledger (profile_id, points, reason) values ($1,-200,'Exchanged for a ₹200 reward')`, [u.id]);
    await t(`insert into offers (code, title, description, amount, max_uses, profile_id) values ($1,'Your reward','₹200 off anything',200,1,$2)`, [code, u.id]);
    return { code };
  });
});

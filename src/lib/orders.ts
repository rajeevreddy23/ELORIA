import 'server-only';
import { tx } from './db';
import { releaseOffer } from './offers';
/** Cancels an unpaid or reserved order once, and puts its stock back. */
export const cancelOrder = (id: string) => tx(async t => {
  const [o] = await t(`update orders set status = 'cancelled' where id = $1 and status in ('awaiting_payment','reserved') returning coupon`, [id]);
  if (!o) return false;
  await t(`update products p set stock = stock + i.qty from order_items i where i.order_id = $1 and i.product_id = p.id`, [id]);
  if (o.coupon) await releaseOffer(t, o.coupon);
  return true;
});

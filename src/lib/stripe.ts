import 'server-only';
import Stripe from 'stripe';
/** Card payments stay off unless a key is set. Live keys are refused until STRIPE_ALLOW_LIVE=true. */
export function stripe() {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) return null;
  if (!/^(sk|rk)_test_/.test(k) && process.env.STRIPE_ALLOW_LIVE !== 'true') { console.warn('Stripe live key ignored: set STRIPE_ALLOW_LIVE=true to take real payments.'); return null; }
  return new Stripe(k);
}

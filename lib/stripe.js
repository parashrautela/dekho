import Stripe from 'stripe';

const key = process.env.STRIPE_SECRET_KEY || '';
// Test keys only. The message never includes the key.
if (!/^(sk|rk)_test_/.test(key)) {
  throw new Error('STRIPE_SECRET_KEY must be a Stripe test key (sk_test_ or rk_test_).');
}

export const stripe = new Stripe(key);

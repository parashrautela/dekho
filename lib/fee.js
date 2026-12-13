// The check fee: each lamp reviewed is one unit on a Stripe billing meter.
import { stripe } from './stripe.js';
import { CHECK_FEE } from './money.js';
import { cardOf } from './extras.js';

const KEY = 'dekho_lamp_check';

async function feePrice() {
  const found = (await stripe.prices.list({ lookup_keys: [KEY], limit: 1 })).data[0];
  if (found) return found.id;
  const meters = await stripe.billing.meters.list({ status: 'active', limit: 100 });
  const meter = meters.data.find((m) => m.event_name === KEY)
    || await stripe.billing.meters.create({ display_name: 'Lamp checks', event_name: KEY, default_aggregation: { formula: 'sum' } });
  const price = await stripe.prices.create({
    currency: 'usd',
    unit_amount: CHECK_FEE,
    lookup_key: KEY,
    recurring: { interval: 'month', usage_type: 'metered', meter: meter.id },
    product_data: { name: 'Lamp check fee' },
  });
  return price.id;
}

// Starts a metered subscription for this order and reports the lamps checked. Safe to retry.
export async function meterChecks(o, lamps, save) {
  let id = o.metadata.fee_sub;
  if (!id) {
    // The first lamp check on every order is free, as a Stripe billing credit.
    await stripe.billing.creditGrants.create({
      customer: o.id,
      name: 'First lamp check free',
      category: 'promotional',
      amount: { type: 'monetary', monetary: { currency: 'usd', value: CHECK_FEE } },
      applicability_config: { scope: { price_type: 'metered' } },
    }, { idempotencyKey: `${o.id}-fee-credit` });
    const sub = await stripe.subscriptions.create({
      customer: o.id,
      items: [{ price: await feePrice() }],
      default_payment_method: cardOf(o),
      off_session: true,
      description: 'Photo check of brass lamps before export from India',
      metadata: { order: o.id },
    }, { idempotencyKey: `${o.id}-fee-sub` });
    id = sub.id;
    o = await save(o, { fee_sub: id });
  }
  await stripe.billing.meterEvents.create(
    { event_name: KEY, identifier: `${o.id}-check`, payload: { stripe_customer_id: o.id, value: String(lamps) } },
    { idempotencyKey: `${o.id}-fee-event` },
  );
  return o;
}

// Raises and charges the fee invoice once the meter has counted the lamps (about a minute).
// Returns null (no fee on this order), { pending: true } or { invoice }. Never breaks the page.
export async function settleFee(o) {
  const id = o.metadata.fee_sub;
  if (!id || !o.metadata.review) return null;
  const get = () => stripe.subscriptions.retrieve(id, { expand: ['latest_invoice'] });
  try {
    let sub = await get();
    if (sub.status !== 'canceled') {
      const preview = await stripe.invoices.createPreview({ customer: o.id, subscription: id });
      if (preview.subtotal < Number(o.metadata.qty) * CHECK_FEE) return { pending: true };
      // Cancelling with invoice_now turns the metered usage into the final invoice.
      await stripe.subscriptions.cancel(id, { invoice_now: true, prorate: false });
      sub = await get();
    }
    let invoice = sub.latest_invoice;
    if (invoice.status === 'draft') {
      invoice = await stripe.invoices.finalizeInvoice(invoice.id, { auto_advance: false });
    }
    if (invoice.status === 'open' && !invoice.attempted) {
      invoice = await stripe.invoices.pay(invoice.id, { off_session: true, payment_method: cardOf(o) })
        .catch(() => stripe.invoices.retrieve(invoice.id));
    }
    return { invoice };
  } catch (error) {
    // Usually a second page load doing the same step at once; the next refresh picks it up.
    console.error('check fee not settled yet:', error.message);
    return { pending: true };
  }
}

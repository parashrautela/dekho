// The smaller Stripe pieces: saved card, card-update portal, Radar, a sample payment link, and the order's trail.
import { stripe } from './stripe.js';
import { LAMP_PRICE, SHIP_TO, usd } from './money.js';

// A card updated in the portal wins over the one saved at Checkout.
export const cardOf = (o) => o.invoice_settings?.default_payment_method || o.metadata.pm;

export async function portalUrl(o, returnUrl) {
  const { data } = await stripe.billingPortal.configurations.list({ active: true, limit: 1 });
  const config = data[0] || await stripe.billingPortal.configurations.create({
    features: { payment_method_update: { enabled: true }, invoice_history: { enabled: true } },
  });
  const session = await stripe.billingPortal.sessions.create({ customer: o.id, configuration: config.id, return_url: returnUrl });
  return session.url;
}

// Radar scores every card payment; this reads its verdict on the deposit.
export async function cardRisk(o) {
  if (!o.metadata.pi) return null;
  const pi = await stripe.paymentIntents.retrieve(o.metadata.pi, { expand: ['latest_charge'] });
  const level = pi.latest_charge?.outcome?.risk_level;
  return ['normal', 'elevated', 'highest'].includes(level) ? level : null;
}

const SAMPLE = 'dekho_sample_lamp';

// One Payment Link the workshop can send anyone who wants a single sample first.
export async function sampleLink() {
  try {
    const links = await stripe.paymentLinks.list({ active: true, limit: 100 });
    const found = links.data.find((l) => l.metadata.dekho === SAMPLE);
    if (found) return found.url;
    const price = (await stripe.prices.list({ lookup_keys: [SAMPLE], limit: 1 })).data[0]
      || await stripe.prices.create({ currency: 'usd', unit_amount: LAMP_PRICE, lookup_key: SAMPLE, product_data: { name: 'Sample brass table lamp' } });
    const link = await stripe.paymentLinks.create({
      line_items: [{ price: price.id, quantity: 1 }],
      payment_method_types: ['card'],
      billing_address_collection: 'required',
      shipping_address_collection: { allowed_countries: SHIP_TO },
      invoice_creation: { enabled: true },
      payment_intent_data: { description: 'One sample brass table lamp, exported from India' },
      metadata: { dekho: SAMPLE },
    });
    return link.url;
  } catch (error) {
    console.error('sample link unavailable:', error.message);
    return null;
  }
}

const invoiceName = (i) => {
  if (i.metadata?.stage === 'pickup') return '40% at pickup';
  if (i.metadata?.stage === 'delivery') return '30% after delivery';
  return i.billing_reason?.startsWith('subscription') ? 'Check fee from the meter' : 'Deposit receipt';
};

// Every Stripe object behind one order, for the panel on the order page: [product, what happened, id, link].
export async function trail(o) {
  try {
    const [invoices, refunds, notes, grants] = await Promise.all([
      stripe.invoices.list({ customer: o.id, limit: 20 }),
      o.metadata.pi ? stripe.refunds.list({ payment_intent: o.metadata.pi, limit: 5 }) : { data: [] },
      stripe.creditNotes.list({ customer: o.id, limit: 5 }),
      stripe.billing.creditGrants.list({ customer: o.id, limit: 5 }),
    ]);
    return [
      ['Customers', 'Holds this order and its state', o.id],
      o.metadata.session && ['Checkout', 'Took the deposit and saved the card', o.metadata.session],
      ...[...invoices.data].reverse().map((i) => ['Invoicing', `${invoiceName(i)}: ${usd(i.amount_paid)}, ${i.status}`, i.id, i.hosted_invoice_url]),
      ...refunds.data.map((r) => ['Refunds', `${usd(r.amount)} back for rejected lamps`, r.id]),
      o.metadata.fee_sub && ['Billing meter', 'Counted the lamps checked', o.metadata.fee_sub],
      ...grants.data.map((g) => ['Billing credits', 'First lamp check free', g.id]),
      ...notes.data.map((n) => ['Credit note', `${usd(n.amount)} taken off the last payment`, n.id, n.pdf]),
    ].filter(Boolean);
  } catch (error) {
    console.error('trail unavailable:', error.message);
    return [];
  }
}

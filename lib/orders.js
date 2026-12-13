// An order is one Stripe Customer; its state lives in the customer's metadata.
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { stripe } from './stripe.js';
import { meterChecks, settleFee } from './fee.js';
import { cardOf } from './extras.js';
import { CLAIM_REASONS, PRICE, SHIP_TO, amounts, creditFor, canMove, validReview } from './money.js';

const PRODUCT = 'hand-finished brass table lamp, made in Moradabad, India, exported from India';

export const code = (o) => o.id.slice(-4).toUpperCase();
export const qtyOf = (o) => Number(o.metadata.qty);
export const reviewOf = (o) => (o.metadata.review ? o.metadata.review.split(',') : []);
export const lampsKept = (o) => {
  const review = reviewOf(o);
  return review.length ? review.filter((c) => c === 'ok').length : qtyOf(o);
};

export const claimOf = (o) => (o.metadata.claim ? o.metadata.claim.split(',').map((entry) => {
  const [lamp, reason] = entry.split(':');
  return { lamp: Number(lamp), reason };
}) : []);
export const creditOf = (o) => (o.metadata.claim_result === 'accepted' ? creditFor(lampsKept(o), claimOf(o).length) : 0);

// The three parts of the price, and what Stripe says about each: [when, amount, paid, failed].
export function stagesOf(o, invoices) {
  const { status } = o.metadata;
  const refunded = Number(o.metadata.refunded || 0);
  const credit = creditOf(o);
  const due = amounts(lampsKept(o));
  const started = status !== 'awaiting_deposit';
  const paid = (started ? amounts(qtyOf(o)).deposit - refunded : 0)
    + (invoices.pickup?.amount_paid || 0) + (invoices.delivery?.amount_paid || 0);
  const stages = [
    ['at order', due.deposit, started, false],
    ['at pickup', due.pickup, invoices.pickup?.status === 'paid', invoices.pickup?.status === 'open'],
    ['after delivery', due.delivery - credit, invoices.delivery?.status === 'paid', invoices.delivery?.status === 'open'],
  ];
  return { paid, total: due.total - credit, stages, refunded, credit };
}

async function save(o, metadata) {
  return stripe.customers.update(o.id, { metadata });
}

const logged = (o, event) => `${o.metadata.log || ''}${Math.floor(Date.now() / 1000)},${event};`.slice(-480);

async function move(o, status, event, extra = {}) {
  if (!canMove(o.metadata.status, status)) throw new Error(`Cannot move ${o.metadata.status} to ${status}`);
  return save(o, { ...extra, status, log: logged(o, event) });
}

export async function createOrder({ qty, email }) {
  return stripe.customers.create({
    email,
    metadata: {
      app: 'dekho',
      qty: String(qty),
      status: 'awaiting_deposit',
      token: randomBytes(16).toString('hex'),
      seller_token: randomBytes(16).toString('hex'),
    },
  });
}

export async function depositSession(o, origin) {
  if (o.metadata.status !== 'awaiting_deposit') return null;
  // Reuse the open Checkout page so one order can never be paid twice.
  if (o.metadata.session) {
    const previous = await stripe.checkout.sessions.retrieve(o.metadata.session);
    if (previous.status === 'open') return previous.url;
    if (previous.status === 'complete') return null;
  }
  const description = `30% deposit for ${qtyOf(o)} x ${PRODUCT}`;
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer: o.id,
    customer_update: { name: 'auto', address: 'auto', shipping: 'auto' },
    billing_address_collection: 'required',
    shipping_address_collection: { allowed_countries: SHIP_TO },
    allowed_payment_method_types: ['card'],
    line_items: [{
      quantity: qtyOf(o),
      price_data: {
        currency: 'usd',
        unit_amount: PRICE.deposit,
        product_data: { name: 'Deposit: brass table lamp', description: `30% deposit for one ${PRODUCT}` },
      },
    }],
    payment_intent_data: { setup_future_usage: 'off_session', description },
    invoice_creation: { enabled: true, invoice_data: { description, metadata: { order: o.id } } },
    metadata: { order: o.id },
    success_url: `${origin}/order/${o.id}?t=${o.metadata.token}&back=1`,
    cancel_url: `${origin}/`,
  });
  await save(o, { session: session.id });
  return session.url;
}

// Shared by the webhook and the order pages. Safe to call any number of times.
export async function confirmDeposit(o, session) {
  if (o.metadata.status !== 'awaiting_deposit') return o;
  if (session.metadata?.order !== o.id || session.payment_status !== 'paid') return o;
  if (session.currency !== 'usd' || session.amount_total !== amounts(qtyOf(o)).deposit) return o;
  const piId = session.payment_intent?.id ?? session.payment_intent;
  const pi = await stripe.paymentIntents.retrieve(piId);
  return move(o, 'making', 'paid', { pi: pi.id, pm: pi.payment_method });
}

export async function sendPhotos(o, photos) {
  if (o.metadata.status !== 'making') return;
  if (photos.length !== qtyOf(o) || new Set(photos).size !== photos.length || !photos.every((p) => /^[1-4]$/.test(p))) return;
  await move(o, 'review', 'photos', { photos: photos.join(',') });
}

// At most one refund per order, ever: we check Stripe first and also send a fixed idempotency key.
async function refundOnce(o, amount) {
  const { data } = await stripe.refunds.list({ payment_intent: o.metadata.pi, limit: 1 });
  if (data.length) return;
  await stripe.refunds.create(
    { payment_intent: o.metadata.pi, amount, metadata: { order: o.id } },
    { idempotencyKey: `${o.id}-refund` },
  );
}

export async function review(o, choices) {
  if (o.metadata.status !== 'review') return;
  // The first submitted choice is stored before money moves, so a retry cannot change it.
  let stored = reviewOf(o);
  if (!stored.length) {
    stored = validReview(choices, qtyOf(o));
    if (!stored) return;
    o = await save(o, { review: stored.join(',') });
  }
  const rejected = stored.filter((c) => c !== 'ok').length;
  const refunded = rejected * PRICE.deposit;
  if (rejected) await refundOnce(o, refunded);
  // Every photo reviewed is one check, approved or not.
  o = await meterChecks(o, stored.length, save);
  const allRejected = rejected === stored.length;
  await move(o, allRejected ? 'refunded' : 'approved', allRejected ? 'refunded' : 'reviewed', {
    refunded: String(refunded),
  });
}

export async function missPhotoDate(o) {
  if (o.metadata.status !== 'making') return;
  const refunded = amounts(qtyOf(o)).deposit;
  await refundOnce(o, refunded);
  await move(o, 'refunded', 'refunded', { refunded: String(refunded) });
}

const STAGE = {
  pickup: '40% at courier pickup',
  delivery: '30% after delivery',
};

// Creates (once) and charges (once) the invoice for a stage. A declined card leaves it open for "Pay now".
async function charge(o, stage) {
  const opts = (step) => ({ idempotencyKey: `${o.id}-${stage}-${step}` });
  const description = `${STAGE[stage]} for ${lampsKept(o)} x ${PRODUCT}`;
  const stored = o.metadata[`inv_${stage}`];
  let invoice = stored
    ? await stripe.invoices.retrieve(stored)
    : await stripe.invoices.create({
        customer: o.id,
        currency: 'usd',
        collection_method: 'charge_automatically',
        auto_advance: false,
        pending_invoice_items_behavior: 'exclude',
        description,
        metadata: { order: o.id, stage },
      }, opts('invoice'));
  if (!stored) o = await save(o, { [`inv_${stage}`]: invoice.id });

  if (invoice.status === 'draft') {
    if (!invoice.lines.data.length) {
      await stripe.invoiceItems.create({
        customer: o.id,
        invoice: invoice.id,
        currency: 'usd',
        amount: amounts(lampsKept(o))[stage],
        description,
      }, opts('item'));
    }
    invoice = await stripe.invoices.finalizeInvoice(invoice.id, { auto_advance: false }, opts('finalize'));
  }
  // An accepted claim is written on the invoice itself as a credit note, before anything is charged.
  const credit = stage === 'delivery' ? creditOf(o) : 0;
  if (credit && invoice.status === 'open' && !invoice.pre_payment_credit_notes_amount) {
    await stripe.creditNotes.create(
      { invoice: invoice.id, amount: credit, reason: 'product_unsatisfactory', memo: 'Lamp returned after a reported problem' },
      opts('credit'),
    );
    invoice = await stripe.invoices.retrieve(invoice.id);
  }
  if (invoice.status === 'open' && !invoice.attempted) {
    try {
      invoice = await stripe.invoices.pay(invoice.id, { off_session: true, payment_method: cardOf(o) }, opts('pay'));
    } catch (error) {
      invoice = await stripe.invoices.retrieve(invoice.id);
      if (!invoice.attempted) throw error;
    }
  }
  return { o, invoice };
}

export async function pickup(o, seal, weight) {
  if (o.metadata.status !== 'approved' || !seal || !weight) return;
  ({ o } = await charge(o, 'pickup'));
  await settleFee(o);
  await move(o, 'in_transit', 'pickup', { box_seal: seal.slice(0, 30), box_weight: weight.slice(0, 10) });
}

export async function deliver(o) {
  if (o.metadata.status !== 'in_transit') return;
  await move(o, 'delivered', 'delivered');
}

// "Everything matches" or 72 hours passed.
export async function confirmDelivery(o) {
  if (o.metadata.status !== 'delivered') return;
  const { o: updated } = await charge(o, 'delivery');
  await sync(updated);
}

// Her word alone moves no money: a report only pauses the last 30%.
export async function reportProblem(o, picks) {
  if (o.metadata.status !== 'delivered' || o.metadata.inv_delivery) return;
  const review = reviewOf(o);
  const claim = picks.flatMap((reason, i) => (review[i] === 'ok' && Object.hasOwn(CLAIM_REASONS, reason) ? [`${i}:${reason}`] : []));
  if (claim.length) await move(o, 'claim', 'claim', { claim: claim.join(',') });
}

export async function decideClaim(o, accept) {
  if (o.metadata.status !== 'claim') return;
  // The first decision is stored before money moves, so a retry cannot change it.
  if (!o.metadata.claim_result) o = await save(o, { claim_result: accept ? 'accepted' : 'rejected' });
  const { o: updated } = await charge(o, 'delivery');
  await sync(updated);
}

export async function invoicesOf(o) {
  const get = (id) => (id ? stripe.invoices.retrieve(id) : null);
  const [pickupInvoice, deliveryInvoice] = await Promise.all([get(o.metadata.inv_pickup), get(o.metadata.inv_delivery)]);
  return { pickup: pickupInvoice, delivery: deliveryInvoice };
}

// Brings the order up to date with what Stripe says was paid.
export async function sync(o) {
  const { status, session } = o.metadata;
  if (status === 'awaiting_deposit' && session) {
    return confirmDeposit(o, await stripe.checkout.sessions.retrieve(session));
  }
  if ((status === 'delivered' || status === 'claim') && o.metadata.inv_delivery) {
    const invoices = await invoicesOf(o);
    if (invoices.pickup?.status === 'paid' && invoices.delivery?.status === 'paid') {
      return move(o, 'complete', 'complete');
    }
  }
  return o;
}

export async function findOrder(id) {
  if (!/^cus_\w+$/.test(id || '')) return null;
  try {
    const o = await stripe.customers.retrieve(id);
    return !o.deleted && o.metadata.app === 'dekho' ? o : null;
  } catch (error) {
    if (error.code === 'resource_missing') return null;
    throw error;
  }
}

// who: 'token' (buyer) or 'seller_token'. A wrong link or token returns null.
export async function openOrder(id, token, who) {
  const o = await findOrder(id);
  if (!o || typeof token !== 'string') return null;
  const a = Buffer.from(token);
  const b = Buffer.from(o.metadata[who] || '');
  return a.length === b.length && timingSafeEqual(a, b) ? sync(o) : null;
}

export async function listOrders() {
  // shortcut: scans the newest 100 customers, add paging or search past that.
  const { data } = await stripe.customers.list({ limit: 100 });
  return Promise.all(data.filter((o) => o.metadata.app === 'dekho').map(sync));
}

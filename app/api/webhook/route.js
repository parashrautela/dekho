import { confirmDeposit, findOrder, sync } from '../../../lib/orders.js';
import { stripe } from '../../../lib/stripe.js';

export async function POST(request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response('Webhook secret is not set', { status: 503 });
  let event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature'), secret);
  } catch {
    return new Response('Bad signature', { status: 400 });
  }
  // Repeats are harmless: both functions act only when the order is still waiting for that step.
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'invoice.paid'].includes(event.type)) {
    const object = event.data.object;
    const o = await findOrder(object.metadata?.order);
    if (o) await (object.object === 'checkout.session' ? confirmDeposit(o, object) : sync(o));
  }
  return Response.json({ received: true });
}

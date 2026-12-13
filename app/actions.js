'use server';

// Every action is a public endpoint: it checks the token and the server decides prices and state.
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { validQty } from '../lib/money.js';
import * as orders from '../lib/orders.js';
import { portalUrl } from '../lib/extras.js';
import { remember } from '../lib/mine.js';

async function goToCheckout(o) {
  const url = await orders.depositSession(o, (await headers()).get('origin'));
  redirect(url || `/order/${o.id}?t=${o.metadata.token}&back=1`);
}

export async function startOrder(form) {
  const qty = validQty(form.get('qty'));
  const email = String(form.get('email') || '').trim();
  if (!qty || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200 || form.get('agree') !== 'on') redirect('/');
  const o = await orders.createOrder({ qty, email });
  await remember(o);
  await goToCheckout(o);
}

async function act(form, who, change) {
  const o = await orders.openOrder(form.get('id'), form.get('t'), who);
  if (!o) notFound();
  if (who === 'token') await remember(o);
  await change(o);
  revalidatePath('/', 'layout');
}

export async function payDeposit(form) {
  await act(form, 'token', goToCheckout);
}
export async function confirmReview(form) {
  await act(form, 'token', (o) => orders.review(o, form.getAll('choice')));
}
export async function reviewTimeout(form) {
  await act(form, 'token', (o) => orders.review(o, Array(orders.qtyOf(o)).fill('ok')));
}
export async function photoDateMissed(form) {
  await act(form, 'token', orders.missPhotoDate);
}
export async function confirmDelivery(form) {
  await act(form, 'token', orders.confirmDelivery);
}
export async function reportProblem(form) {
  await act(form, 'token', (o) => orders.reportProblem(o, form.getAll('claim')));
}
export async function updateCard(form) {
  await act(form, 'token', async (o) => {
    const origin = (await headers()).get('origin');
    redirect(await portalUrl(o, `${origin}/order/${o.id}?t=${o.metadata.token}`));
  });
}
export async function acceptClaim(form) {
  await act(form, 'seller_token', (o) => orders.decideClaim(o, true));
}
export async function rejectClaim(form) {
  await act(form, 'seller_token', (o) => orders.decideClaim(o, false));
}
export async function sendPhotos(form) {
  await act(form, 'seller_token', (o) => orders.sendPhotos(o, form.getAll('photo')));
}
export async function courierPickedUp(form) {
  const text = (name) => String(form.get(name) || '').trim();
  await act(form, 'seller_token', (o) => orders.pickup(o, text('seal'), text('weight')));
}
export async function courierDelivered(form) {
  await act(form, 'seller_token', orders.deliver);
}

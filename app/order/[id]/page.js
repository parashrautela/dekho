import { notFound } from 'next/navigation';
import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, CalendarIcon, CameraIcon, CheckTickCircleIcon, CheckTickCircleSolidIcon, ClockIcon, CreditCardIcon, EyeOnIcon, LockCloseIcon, Package01Icon, PlayCircleIcon, ShieldCheckIcon, TruckIcon, WalletIcon } from '@pikaicons/core-free';
import * as actions from '../../actions.js';
import { CHECK_FEE, PRICE, amounts, usd } from '../../../lib/money.js';
import { settleFee } from '../../../lib/fee.js';
import { code, invoicesOf, lampsKept, openOrder, qtyOf, reviewOf } from '../../../lib/orders.js';
import { Refresher, Submit } from '../../ui.js';
import ReviewForm from './review-form.js';
import { Head, LampStrip, TopBar } from '../../bits.js';

const STEPS = ['Deposit', 'Making', 'Review', 'Shipped', 'Delivered', 'Done'];
const STEP = { awaiting_deposit: 0, making: 1, review: 2, approved: 2, in_transit: 3, delivered: 4, complete: 6 };
const NEXT = {
  awaiting_deposit: 'Next: 30% to order',
  making: 'Next: 40% at pickup',
  review: 'Next: 40% at pickup',
  approved: 'Next: 40% at pickup',
  in_transit: 'Next: 30% after delivery',
  delivered: 'Next: 30% after delivery',
  complete: 'Paid in full',
  refunded: 'Order closed',
};
const HEADLINE = {
  awaiting_deposit: 'One step to start your lamps.',
  making: 'Your lamps are on the bench.',
  review: 'Your lamps are ready to check.',
  approved: 'Approved. Waiting for the courier.',
  in_transit: 'Your lamps are on the way.',
  delivered: 'Your box has arrived.',
  complete: 'Paid in full. Enjoy the light.',
  refunded: 'Order closed and refunded.',
};
const EVENTS = {
  paid: 'Deposit paid',
  photos: 'Photos sent',
  reviewed: 'Review confirmed',
  refunded: 'Deposit refunded',
  pickup: 'Courier picked up',
  delivered: 'Courier delivered',
  complete: 'Paid in full',
};

const EVENT_ICONS = {
  paid: CreditCardIcon,
  photos: CameraIcon,
  reviewed: EyeOnIcon,
  refunded: WalletIcon,
  pickup: TruckIcon,
  delivered: Package01Icon,
  complete: CheckTickCircleIcon,
};

export default async function OrderPage({ params, searchParams }) {
  const { id } = await params;
  const { t, back } = await searchParams;
  const o = await openOrder(id, t, 'token');
  if (!o) notFound();

  const meta = o.metadata;
  const { status } = meta;
  const qty = qtyOf(o);
  const kept = lampsKept(o);
  const refunded = Number(meta.refunded || 0);
  const invoices = await invoicesOf(o);
  const fee = await settleFee(o);
  const unpaid = [...Object.values(invoices), fee?.invoice].filter((i) => i?.status === 'open');
  const paid = (status === 'awaiting_deposit' ? 0 : amounts(qty).deposit - refunded)
    + (invoices.pickup?.amount_paid || 0) + (invoices.delivery?.amount_paid || 0);
  const pending = status === 'awaiting_deposit' && back;
  const review = reviewOf(o);
  // Display only: the three parts of the total, and what Stripe says about each.
  const due = amounts(kept);
  const stages = [
    ['at order', due.deposit, status !== 'awaiting_deposit', false],
    ['at pickup', due.pickup, invoices.pickup?.status === 'paid', invoices.pickup?.status === 'open'],
    ['after delivery', due.delivery, invoices.delivery?.status === 'paid', invoices.delivery?.status === 'open'],
  ];
  const next = stages.findIndex(([, , done, failed]) => !done && !failed);
  const ids = <><input type="hidden" name="id" value={o.id} /><input type="hidden" name="t" value={t} /></>;
  const button = (action, label, className) => (
    <form action={action}>{ids}<Submit className={className}>{label}</Submit></form>
  );

  return (
    <main className="page">
      <TopBar context={`Order #${code(o)}`} />
      <div className="intro">
        <p className="cat">Order #{code(o)} · {qty} {qty === 1 ? 'lamp' : 'lamps'}</p>
        <h1>{HEADLINE[status]}</h1>
        <p className="lede">Noor Brass Works. Each lamp has a numbered tamper seal, so what you approve is what arrives.</p>
        {status !== 'refunded' && (
          <ol className="status" aria-label="Order status">
            {STEPS.map((step, i) => (
              <li key={step} className={i < STEP[status] ? 'done' : i === STEP[status] ? 'now' : undefined} aria-current={i === STEP[status] ? 'step' : undefined}>
                <span className="label">
                  {i !== STEP[status] && <span className="sr">{i < STEP[status] ? 'Done: ' : 'Not started: '}</span>}
                  {step}
                </span>
                <span className="dot">{i < STEP[status] && <PikaIcon icon={CheckTickCircleSolidIcon} size={18} />}</span>
              </li>
            ))}
          </ol>
        )}

      </div>
      <div className="band">
        {unpaid.map((invoice) => (
          <div className="banner failed" role="alert" key={invoice.id}>
            <PikaIcon icon={AlertTriangleIcon} size={24} />
            <p><strong>Payment failed.</strong> {usd(invoice.amount_remaining)} is still due.</p>
            <a className="btn primary" href={invoice.hosted_invoice_url} target="_blank" rel="noreferrer"><PikaIcon icon={CreditCardIcon} size={20} />Pay now</a>
          </div>
        ))}
        {(unpaid.length > 0 || pending || fee?.pending) && <Refresher />}

        {status === 'review' && <ReviewForm id={o.id} t={t} photos={meta.photos.split(',')} />}

        <div className="duo">
          <section className="card money">
            <p className="cat">Paid so far</p>
            <p className="amount">{usd(paid)} <span>{status === 'refunded' ? `after ${usd(refunded)} refund` : `of ${usd(amounts(kept).total)}`}</span></p>
            <p className="muted">{NEXT[status]}</p>
            <p className="muted" role="status">
              {!fee ? `Plus a ${usd(CHECK_FEE)} check fee for each lamp you review.`
                : `Check fee ${usd(qty * CHECK_FEE)} (${qty} × ${usd(CHECK_FEE)}): ${fee.pending ? 'Stripe is counting, billed in about a minute' : fee.invoice.status === 'paid' ? 'paid' : 'due'}`}
            </p>
            {status !== 'refunded' && (
              <ol className="stages" aria-label="Payment in three parts">
                {stages.map(([when, amount, done, failed], i) => {
                  const [name, word, icon] = done ? ['paid', 'Paid', CheckTickCircleSolidIcon]
                    : failed ? ['due', 'Due', AlertTriangleIcon]
                      : i === next ? ['next', 'Next', ClockIcon] : ['later', 'Later', null];
                  return (
                    <li key={when} className={name}>
                      <strong>{icon && <PikaIcon icon={icon} size={16} />} {word}</strong>
                      <b>{usd(amount)}</b>
                      <span>{when}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            {status !== 'refunded' && refunded > 0 && (
              <p className="refund"><PikaIcon icon={WalletIcon} size={24} />{usd(refunded)} back on your card</p>
            )}
          </section>

          <div className="stack">
            {status === 'awaiting_deposit' && (pending
              ? <div className="banner loading" role="status">Payment pending. Checking again every 3 seconds…</div>
              : <section className="card panel"><Head icon={CreditCardIcon}>Pay your deposit</Head>{button(actions.payDeposit, <><PikaIcon icon={LockCloseIcon} size={20} />Pay {usd(amounts(qty).deposit)}</>)}</section>)}

            {status === 'making' && (
              <section className="card panel"><Head icon={ClockIcon}>Your lamps are being made</Head><p>The workshop will send a photo of each one.</p></section>
            )}

            {status === 'approved' && (
              <section className="card panel">
                <Head icon={TruckIcon}>Waiting for pickup</Head>
                <p>Approving charged nothing. {usd(kept * PRICE.pickup)} is charged when the courier picks up the box.</p>
              </section>
            )}

            {status === 'in_transit' && (
              <section className="card panel"><Head icon={TruckIcon}>On the way</Head><p className="note"><PikaIcon icon={ShieldCheckIcon} size={20} />Box seal {meta.box_seal} · {meta.box_weight} kg at dispatch</p></section>
            )}

            {status === 'delivered' && (
              <section className="card panel">
                <Head icon={Package01Icon}>Your box arrived</Head>
                <p className="note"><PikaIcon icon={ShieldCheckIcon} size={20} />Box seal {meta.box_seal} · {meta.box_weight} kg at dispatch</p>
                <p>Check your box. You have 72 hours.</p>
                {!invoices.delivery && button(actions.confirmDelivery, <><PikaIcon icon={CheckTickCircleIcon} size={20} />Everything matches: pay {usd(kept * PRICE.delivery)}</>)}
              </section>
            )}

            {status === 'complete' && <section className="card panel"><Head icon={CheckTickCircleIcon}>All done</Head><p>Paid in full.</p></section>}

            {status === 'refunded' && (
              <section className="card panel"><Head icon={WalletIcon}>Deposit refunded</Head><p>{usd(refunded)} went back to your card. This order is closed.</p></section>
            )}

            {meta.log && (
              <section className="card">
                <h2>Activity</h2>
                <ul className="activity">
                  {meta.log.split(';').filter(Boolean).map((entry, i) => {
                    const [time, event] = entry.split(',');
                    return (
                      <li key={i}>
                        {EVENT_ICONS[event] && <span className="ico"><PikaIcon icon={EVENT_ICONS[event]} size={16} /></span>}
                        <span>{EVENTS[event]}</span>
                        <time>{new Date(time * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</time>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

          </div>
        </div>
        {review.length > 0 && meta.photos && (
          <section>
            <h2 className="caption">Your lamps</h2>
            <LampStrip photos={meta.photos.split(',')} review={review} />
          </section>
        )}

        {(status === 'making' || status === 'review' || (status === 'delivered' && !invoices.delivery)) && (
          <aside className="demo" aria-label="Demo controls">
            <strong><PikaIcon icon={PlayCircleIcon} size={16} /> Demo controls</strong>
            {status === 'making' && button(actions.photoDateMissed, <><PikaIcon icon={CalendarIcon} size={20} />Photo date missed</>, 'btn')}
            {status === 'review' && button(actions.reviewTimeout, <><PikaIcon icon={ClockIcon} size={20} />72 hours passed</>, 'btn')}
            {status === 'delivered' && button(actions.confirmDelivery, <><PikaIcon icon={ClockIcon} size={20} />72 hours passed</>, 'btn')}
          </aside>
        )}
      </div>
    </main>
  );
}

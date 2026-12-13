import { notFound } from 'next/navigation';
import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, CalendarIcon, CameraIcon, CheckTickCircleIcon, CheckTickCircleSolidIcon, ClockIcon, CreditCardIcon, EyeOnIcon, LockCloseIcon, Package01Icon, PlayCircleIcon, ShieldCheckIcon, TruckIcon, WalletIcon } from '@pikaicons/core-free';
import * as actions from '../../actions.js';
import { CHECK_FEE, CLAIM_REASONS, PRICE, amounts, seal, usd } from '../../../lib/money.js';
import { settleFee } from '../../../lib/fee.js';
import { trail } from '../../../lib/extras.js';
import { claimOf, code, invoicesOf, lampsKept, openOrder, qtyOf, reviewOf, stagesOf } from '../../../lib/orders.js';
import { Refresher, Submit } from '../../ui.js';
import ReviewForm from './review-form.js';
import { Head, LampStrip, RoleSwitch, Stages, StripeTrail, TopBar } from '../../bits.js';

const STEPS = ['Deposit', 'Making', 'Review', 'Shipped', 'Delivered', 'Done'];
const STEP = { awaiting_deposit: 0, making: 1, review: 2, approved: 2, in_transit: 3, delivered: 4, claim: 4, complete: 6 };
const NEXT = {
  awaiting_deposit: 'Next: 30% to order',
  making: 'Next: 40% at pickup',
  review: 'Next: 40% at pickup',
  approved: 'Next: 40% at pickup',
  in_transit: 'Next: 30% after delivery',
  delivered: 'Next: 30% after delivery',
  claim: 'Last payment paused',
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
  claim: 'Your last payment is paused.',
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
  claim: 'Problem reported',
  complete: 'Paid in full',
};

const EVENT_ICONS = {
  paid: CreditCardIcon,
  photos: CameraIcon,
  reviewed: EyeOnIcon,
  refunded: WalletIcon,
  pickup: TruckIcon,
  delivered: Package01Icon,
  claim: AlertTriangleIcon,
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
  const invoices = await invoicesOf(o);
  const fee = await settleFee(o);
  const rows = await trail(o);
  const claim = claimOf(o);
  const review = reviewOf(o);
  const { paid, total, stages, refunded, credit } = stagesOf(o, invoices);
  const unpaid = [...Object.values(invoices), fee?.invoice].filter((i) => i?.status === 'open');
  const pending = status === 'awaiting_deposit' && back;
  const ids = <><input type="hidden" name="id" value={o.id} /><input type="hidden" name="t" value={t} /></>;
  const button = (action, label, className) => (
    <form action={action}>{ids}<Submit className={className}>{label}</Submit></form>
  );

  return (
    <main className="page app">
      <TopBar context={<a href="/orders">My orders</a>}>
        <RoleSwitch role="Buyer" seller={`/seller/order/${o.id}?t=${meta.seller_token}`} />
      </TopBar>
      <div className="intro">
        <p className="cat">Order #{code(o)} · {qty} {qty === 1 ? 'lamp' : 'lamps'} · Noor Brass Works</p>
        <h1>{HEADLINE[status]}</h1>
        {status !== 'refunded' && (
          <ol className="status" aria-label="Order status">
            {STEPS.map((step, i) => (
              <li key={step} className={i < STEP[status] ? 'done' : i === STEP[status] ? 'now' : undefined} aria-current={i === STEP[status] ? 'step' : undefined}>
                <span className="label">
                  {i !== STEP[status] && <span className="sr">{i < STEP[status] ? 'Done: ' : 'Not started: '}</span>}
                  {step}
                </span>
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

        {status === 'awaiting_deposit' && (pending
          ? <div className="banner loading" role="status">Payment pending. Checking again every 3 seconds…</div>
          : (
            <section className="card now-card">
              <Head icon={CreditCardIcon}>Pay your deposit</Head>
              <p>The workshop starts once the 30% is paid.</p>
              {button(actions.payDeposit, <><PikaIcon icon={LockCloseIcon} size={20} />Pay {usd(amounts(qty).deposit)}</>)}
            </section>
          ))}

        {status === 'making' && (
          <section className="card now-card">
            <Head icon={ClockIcon}>Nothing to do yet</Head>
            <p>The workshop is making your lamps and will send a photo of each one.</p>
          </section>
        )}

        {status === 'approved' && (
          <section className="card now-card">
            <Head icon={TruckIcon}>Waiting for pickup</Head>
            <p>Approving charged nothing. {usd(kept * PRICE.pickup)} is charged when the courier picks up the box.</p>
          </section>
        )}

        {status === 'in_transit' && (
          <section className="card now-card">
            <Head icon={TruckIcon}>On the way</Head>
            <p className="note"><PikaIcon icon={ShieldCheckIcon} size={20} />Box seal {meta.box_seal} · {meta.box_weight} kg at dispatch</p>
          </section>
        )}

        {status === 'delivered' && (
          <section className="card now-card">
            <Head icon={Package01Icon}>Check your box</Head>
            <p className="note"><PikaIcon icon={ShieldCheckIcon} size={20} />It should say box seal {meta.box_seal} and weigh {meta.box_weight} kg. You have 72 hours.</p>
            {!invoices.delivery && button(actions.confirmDelivery, <><PikaIcon icon={CheckTickCircleIcon} size={20} />Everything matches: pay {usd(kept * PRICE.delivery)}</>)}
            {!invoices.delivery && (
              <details className="report">
                <summary>Something is wrong</summary>
                <form className="form" action={actions.reportProblem}>
                  {ids}
                  {review.map((verdict, i) => (verdict === 'ok'
                    ? (
                      <div className="field" key={i}>
                        <label htmlFor={`c${i}`}>Lamp {i + 1}, seal {seal(i)}</label>
                        <select id={`c${i}`} name="claim" defaultValue="">
                          <option value="">No problem</option>
                          {Object.entries(CLAIM_REASONS).map(([key, text]) => <option key={key} value={key}>{text[0].toUpperCase() + text.slice(1)}</option>)}
                        </select>
                      </div>
                    )
                    : <input type="hidden" name="claim" value="" key={i} />))}
                  <p className="fine">This pauses the last payment. Nothing is charged or refunded until it is decided.</p>
                  <Submit><PikaIcon icon={AlertTriangleIcon} size={20} />Pause my last payment</Submit>
                </form>
              </details>
            )}
          </section>
        )}

        {status === 'claim' && (
          <section className="card now-card">
            <Head icon={AlertTriangleIcon}>The workshop is checking</Head>
            {claim.map(({ lamp, reason }) => <p key={lamp}>Lamp {lamp + 1}: {CLAIM_REASONS[reason]}</p>)}
            <p className="muted">Your last {usd(amounts(kept).delivery)} has not been charged.</p>
          </section>
        )}

        {status === 'complete' && (
          <section className="card now-card">
            <Head icon={CheckTickCircleIcon}>All done</Head>
            <p>{credit ? `${usd(credit)} came off your last payment with a credit note.` : claim.length ? 'The claim was not accepted, so the last payment was charged.' : 'Every payment went through.'}</p>
          </section>
        )}

        {status === 'refunded' && (
          <section className="card now-card">
            <Head icon={WalletIcon}>Deposit refunded</Head>
            <p>{usd(refunded)} went back to your card. This order is closed.</p>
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

        <div className="duo">
          <section className="card money">
            <p className="cat">Paid so far</p>
            <p className="amount">{usd(paid)} <span>{status === 'refunded' ? `after ${usd(refunded)} refund` : `of ${usd(total)}`}</span></p>
            <p className="muted">{NEXT[status]}</p>
            {status !== 'refunded' && <Stages stages={stages} />}
            {status !== 'refunded' && refunded > 0 && (
              <p className="refund"><PikaIcon icon={WalletIcon} size={24} />{usd(refunded)} back on your card</p>
            )}
            <p className="fine" role="status">
              {!fee ? `Plus a ${usd(CHECK_FEE)} check fee for each lamp you review. The first is free.`
                : `Check fee ${usd((qty - 1) * CHECK_FEE)} (${qty} checked, first free): ${fee.pending ? 'Stripe is counting, billed in about a minute' : fee.invoice.status === 'paid' ? 'paid' : 'due'}`}
            </p>
            {!['awaiting_deposit', 'complete', 'refunded'].includes(status) && button(actions.updateCard, <><PikaIcon icon={CreditCardIcon} size={20} />Update my card</>, 'btn')}
          </section>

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

        {review.length > 0 && meta.photos && (
          <section>
            <h2 className="caption">Your lamps</h2>
            <LampStrip photos={meta.photos.split(',')} review={review} />
          </section>
        )}

        <StripeTrail rows={rows} />
      </div>
    </main>
  );
}

import { notFound } from 'next/navigation';
import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, CameraIcon, CheckTickCircleIcon, ClockIcon, SendPlaneHorizontalIcon, TruckIcon } from '@pikaicons/core-free';
import * as actions from '../../../actions.js';
import { CLAIM_REASONS, seal, usd } from '../../../../lib/money.js';
import { cardRisk } from '../../../../lib/extras.js';
import { claimOf, code, invoicesOf, openOrder, qtyOf, reviewOf, stagesOf } from '../../../../lib/orders.js';
import { myOrders } from '../../../../lib/mine.js';
import { SELLER_STATE } from '../../../../lib/seller.js';
import { PhotoPick, Submit } from '../../../ui.js';
import { Head, LampStrip, RoleSwitch, Stages, TopBar } from '../../../bits.js';

export default async function SellerOrder({ params, searchParams }) {
  const { id } = await params;
  const { t } = await searchParams;
  const o = await openOrder(id, t, 'seller_token');
  if (!o) notFound();

  const { status } = o.metadata;
  const qty = qtyOf(o);
  const invoices = await invoicesOf(o);
  const unpaid = Object.values(invoices).some((i) => i?.status === 'open');
  const address = o.shipping?.address;
  const review = reviewOf(o);
  const risk = await cardRisk(o);
  const claim = claimOf(o);
  const { paid, total, stages, refunded } = stagesOf(o, invoices);
  // The switch to the buyer's side is offered only to the browser that placed the order.
  const mine = (await myOrders()).some(([orderId, token]) => orderId === o.id && token === o.metadata.token);
  const ids = <><input type="hidden" name="id" value={o.id} /><input type="hidden" name="t" value={t} /></>;

  return (
    <main className="page app">
      <TopBar context={<a href="/seller">All orders</a>}>
        <RoleSwitch role="Workshop" buyer={mine ? `/order/${o.id}?t=${o.metadata.token}` : null} />
      </TopBar>
      <div className="intro">
        <p className="cat">Order #{code(o)} · {qty} {qty === 1 ? 'lamp' : 'lamps'}{address && ` · ships to ${[address.city, address.country].filter(Boolean).join(', ')}`}</p>
        <h1>{SELLER_STATE[status].title}</h1>
        {risk && <p className="note muted"><PikaIcon icon={CheckTickCircleIcon} size={20} />Stripe Radar rated the buyer&apos;s card: {risk} risk</p>}
      </div>
      <div className="band">
        {unpaid && (
          <div className="banner failed">
            <PikaIcon icon={AlertTriangleIcon} size={24} />
            <p>A payment failed. The buyer has a Pay now link.</p>
          </div>
        )}

        {status === 'claim' && (
          <section className="card panel">
            <Head icon={AlertTriangleIcon}>Buyer reported a problem</Head>
            {claim.map(({ lamp, reason }) => <p key={lamp}>Lamp {lamp + 1}, seal {seal(lamp)}: {CLAIM_REASONS[reason]}</p>)}
            <p className="muted">The last payment is paused. In a real launch Dekho decides this from the box photos, not the workshop.</p>
            <div className="row">
              <form action={actions.acceptClaim}>{ids}<Submit>Accept claim (lamp returned)</Submit></form>
              <form action={actions.rejectClaim}>{ids}<Submit className="btn wide">Reject claim</Submit></form>
            </div>
          </section>
        )}

        {status === 'making' && (
          <form className="send" action={actions.sendPhotos}>
            {ids}
            <div className="caption">
              <Head icon={CameraIcon}>Photograph each lamp</Head>
              <p className="muted">Each lamp needs its own photo, showing its seal and base. This demo uses sample photos.</p>
            </div>
            <div className="lamps">
              {Array.from({ length: qty }, (_, i) => (
                <fieldset className="card lamp" key={i}>
                  <legend><span className="name">Lamp {i + 1}</span><span className="sr"> · </span><span className="cat">seal {seal(i)}</span></legend>
                  <PhotoPick i={i} />
                </fieldset>
              ))}
            </div>
            <Submit><PikaIcon icon={SendPlaneHorizontalIcon} size={20} />Send {qty} {qty === 1 ? 'photo' : 'photos'}</Submit>
          </form>
        )}

        {status === 'approved' && (
          <aside className="card panel courier" aria-label="Simulated courier">
            <Head icon={TruckIcon}>Simulated courier</Head>
            <p>In a real launch the courier reports this, not the workshop.</p>
            <form className="form" action={actions.courierPickedUp}>
              {ids}
              <div className="field"><label htmlFor="box">Box seal number</label><input id="box" name="seal" defaultValue="BX-9931" required maxLength={30} /></div>
              <div className="field"><label htmlFor="weight">Weight (kg)</label><input id="weight" name="weight" type="number" step="0.1" min="0.1" defaultValue="6.2" required /></div>
              <Submit>Demo: courier picked up</Submit>
            </form>
          </aside>
        )}

        {status === 'in_transit' && (
          <aside className="card panel courier" aria-label="Simulated courier">
            <Head icon={TruckIcon}>Simulated courier</Head>
            <p>In a real launch the courier reports this, not the workshop.</p>
            <form action={actions.courierDelivered}>{ids}<Submit>Demo: courier delivered</Submit></form>
          </aside>
        )}

        {status !== 'awaiting_deposit' && status !== 'refunded' && (
          <section className="card money">
            <p className="cat">Paid by the buyer</p>
            <p className="amount">{usd(paid)} <span>of {usd(total)}</span></p>
            <Stages stages={stages} />
            {refunded > 0 && <p className="fine">{usd(refunded)} was refunded for rejected lamps.</p>}
          </section>
        )}

        {o.metadata.photos && (
          <section>
            <h2 className="caption">Lamps</h2>
            <LampStrip photos={o.metadata.photos.split(',')} review={review} />
          </section>
        )}
      </div>
    </main>
  );
}

import { notFound } from 'next/navigation';
import { PikaIcon } from '@pikaicons/react';
import { AlertCircleIcon, AlertTriangleIcon, ArrowLeftIcon, CameraIcon, CheckTickCircleIcon, ClockIcon, SendPlaneHorizontalIcon, TruckIcon } from '@pikaicons/core-free';
import * as actions from '../../../actions.js';
import { seal } from '../../../../lib/money.js';
import { code, invoicesOf, openOrder, qtyOf, reviewOf } from '../../../../lib/orders.js';
import { SELLER_STATE } from '../../../../lib/seller.js';
import { PhotoPick, Submit } from '../../../ui.js';
import { Head, LampStrip, TopBar } from '../../../bits.js';

const GROUP_ICONS = { 'Needs you': AlertCircleIcon, Waiting: ClockIcon, Done: CheckTickCircleIcon };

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
  const ids = <><input type="hidden" name="id" value={o.id} /><input type="hidden" name="t" value={t} /></>;

  return (
    <main className="page">
      <TopBar context="Workshop">
        <a className="cta" href="/seller"><PikaIcon icon={ArrowLeftIcon} size={20} />All orders</a>
      </TopBar>
      <div className="intro">
        <h1>Order #{code(o)} <span>· {qty} {qty === 1 ? 'lamp' : 'lamps'}</span></h1>
        <div className="lede">
          {address && <p className="note"><PikaIcon icon={TruckIcon} size={20} />Ship to {[address.city, address.country].filter(Boolean).join(', ')}</p>}
          <p><span className={`tag ${SELLER_STATE[status].tag}`}><PikaIcon icon={GROUP_ICONS[SELLER_STATE[status].group]} size={16} />{SELLER_STATE[status].text}</span></p>
        </div>
      </div>
      <div className="band">
        {unpaid && (
          <div className="banner failed">
            <PikaIcon icon={AlertTriangleIcon} size={24} />
            <p>A payment failed. The buyer has a Pay now link.</p>
          </div>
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

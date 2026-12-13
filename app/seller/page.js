import { PikaIcon } from '@pikaicons/react';
import { ChevronRightIcon, Package01Icon } from '@pikaicons/core-free';
import { code, lampsKept, listOrders, qtyOf } from '../../lib/orders.js';
import { sampleLink } from '../../lib/extras.js';
import { LAMP_PRICE, usd } from '../../lib/money.js';
import { SELLER_STATE } from '../../lib/seller.js';
import { CopyLink } from '../ui.js';
import { RoleSwitch, TopBar, lampSrc } from '../bits.js';

export const dynamic = 'force-dynamic';

const value = (o) => lampsKept(o) * LAMP_PRICE;

function Row({ o }) {
  const { status, photos, seller_token: token } = o.metadata;
  const { group, text } = SELLER_STATE[status];
  const city = o.shipping?.address?.city;
  return (
    <li>
      <a href={`/seller/order/${o.id}?t=${token}`} className={group === 'Needs you' ? 'urgent' : undefined}>
        <span className="thumbs">
          {photos
            ? photos.split(',').map((photo, i) => <img key={i} src={lampSrc(photo)} alt="" />)
            : <span className="ico"><PikaIcon icon={Package01Icon} size={20} /></span>}
        </span>
        <span className="who">
          <strong>#{code(o)}</strong>
          <span className="muted">{qtyOf(o)} {qtyOf(o) === 1 ? 'lamp' : 'lamps'}{city && ` · ${city}`}</span>
        </span>
        <span className="state-text">{text}</span>
        <b>{usd(value(o))}</b>
        <PikaIcon icon={ChevronRightIcon} size={20} />
      </a>
    </li>
  );
}

export default async function Seller() {
  const orders = await listOrders();
  const sample = await sampleLink();
  const of = (group) => orders.filter((o) => o.metadata.status !== 'awaiting_deposit' && SELLER_STATE[o.metadata.status].group === group);
  const [needs, waiting, done] = ['Needs you', 'Waiting', 'Done'].map(of);
  const unpaid = orders.filter((o) => o.metadata.status === 'awaiting_deposit');
  const open = [...needs, ...waiting].reduce((sum, o) => sum + value(o), 0);
  const list = (items, empty) => (items.length
    ? <ul className="rows">{items.map((o) => <Row key={o.id} o={o} />)}</ul>
    : <p className="card muted">{empty}</p>);

  return (
    <main className="page app">
      <TopBar context="Noor Brass Works">
        <RoleSwitch role="Workshop" buyer="/orders" />
      </TopBar>
      <div className="intro">
        <h1>{needs.length ? `${needs.length} ${needs.length === 1 ? 'order needs' : 'orders need'} you.` : 'Nothing waiting on you.'}</h1>
        <dl className="stats">
          <div><dt>Needs you</dt><dd>{needs.length}</dd></div>
          <div><dt>In progress</dt><dd>{waiting.length}</dd></div>
          <div><dt>Finished</dt><dd>{done.length}</dd></div>
          <div><dt>Open order value</dt><dd>{usd(open)}</dd></div>
        </dl>
      </div>
      <div className="band">
        <section>
          <h2 className="caption">Needs you</h2>
          {list(needs, 'Nothing to do right now.')}
        </section>
        <section>
          <h2 className="caption">In progress</h2>
          {list(waiting, 'No orders in progress.')}
        </section>
        {done.length > 0 && (
          <details className="group">
            <summary>Finished ({done.length})</summary>
            {list(done)}
          </details>
        )}
        {unpaid.length > 0 && (
          <details className="group">
            <summary>Not paid yet ({unpaid.length})</summary>
            {list(unpaid)}
          </details>
        )}
        {sample && (
          <section className="card sample">
            <div>
              <h2>Sell one sample first</h2>
              <p className="muted">A $50 Stripe Payment Link to send on WhatsApp or email.</p>
              <a href={sample} target="_blank" rel="noreferrer">{sample}</a>
            </div>
            <CopyLink url={sample} />
          </section>
        )}
      </div>
    </main>
  );
}

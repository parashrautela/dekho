import { PikaIcon } from '@pikaicons/react';
import { ChevronRightIcon, Package01Icon } from '@pikaicons/core-free';
import { code, lampsKept, openOrder, qtyOf } from '../../lib/orders.js';
import { myOrders } from '../../lib/mine.js';
import { LAMP_PRICE, usd } from '../../lib/money.js';
import { BUYER_STATE } from '../../lib/seller.js';
import { RoleSwitch, TopBar, lampSrc } from '../bits.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dekho | My orders' };

export default async function Orders() {
  // openOrder checks each stored token, so only real orders of this browser appear.
  const orders = (await Promise.all((await myOrders()).map(([id, token]) => openOrder(id, token, 'token')))).filter(Boolean);
  const waiting = orders.filter((o) => BUYER_STATE[o.metadata.status].action).length;

  return (
    <main className="page app">
      <TopBar context={<a href="/#order">New order</a>}>
        <RoleSwitch role="Buyer" seller="/seller" />
      </TopBar>
      <div className="intro">
        <h1>{!orders.length ? 'No orders yet.' : waiting ? `${waiting} ${waiting === 1 ? 'order needs' : 'orders need'} you.` : 'Your orders.'}</h1>
      </div>
      <div className="band">
        {!orders.length && (
          <div className="card empty">
            <PikaIcon icon={Package01Icon} size={40} />
            <p>Orders you place in this browser show up here.</p>
            <a className="btn primary" href="/#order">Order lamps</a>
          </div>
        )}
        {orders.length > 0 && (
          <ul className="rows">
            {orders.map((o) => {
              const { status, photos, token } = o.metadata;
              const { text, action } = BUYER_STATE[status];
              return (
                <li key={o.id}>
                  <a href={`/order/${o.id}?t=${token}`} className={action ? 'urgent' : undefined}>
                    <span className="thumbs">
                      {photos
                        ? photos.split(',').map((photo, i) => <img key={i} src={lampSrc(photo)} alt="" />)
                        : <span className="ico"><PikaIcon icon={Package01Icon} size={20} /></span>}
                    </span>
                    <span className="who">
                      <strong>#{code(o)}</strong>
                      <span className="muted">{qtyOf(o)} {qtyOf(o) === 1 ? 'lamp' : 'lamps'} · Noor Brass Works</span>
                    </span>
                    <span className="state-text">{text}</span>
                    <b>{usd(lampsKept(o) * LAMP_PRICE)}</b>
                    <PikaIcon icon={ChevronRightIcon} size={20} />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}

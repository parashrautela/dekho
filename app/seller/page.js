import { PikaIcon } from '@pikaicons/react';
import { AlertCircleIcon, ArrowRightIcon, CheckTickCircleIcon, ChevronRightIcon, ClockIcon, Package01Icon } from '@pikaicons/core-free';
import { code, listOrders, qtyOf } from '../../lib/orders.js';
import { SELLER_STATE } from '../../lib/seller.js';
import { CopyLink } from '../ui.js';
import { TopBar, lampSrc } from '../bits.js';

export const dynamic = 'force-dynamic';

const GROUPS = ['Needs you', 'Waiting', 'Done'];
const anchor = (group) => group.replace(' ', '-').toLowerCase();
const GROUP_ICONS = { 'Needs you': AlertCircleIcon, Waiting: ClockIcon, Done: CheckTickCircleIcon };

export default async function Seller() {
  const orders = await listOrders();
  return (
    <main className="page">
      <TopBar context="Workshop">
        <a className="cta" href="/">View as buyer<PikaIcon icon={ArrowRightIcon} size={20} /></a>
      </TopBar>
      <div className="intro">
        <h1>Noor Brass Works</h1>
        <p className="lede">Moradabad. Photograph each lamp with its seal, then hand the box to the courier.</p>
        {orders.length > 0 && (
          <nav className="pills" aria-label="Order groups">
            {GROUPS.map((group) => {
              const count = orders.filter((o) => SELLER_STATE[o.metadata.status].group === group).length;
              return (
                <a key={group} href={`#${anchor(group)}`} className={group === 'Needs you' && count ? 'pill on' : 'pill'}>
                  <span>{group} <b>{count}</b></span>
                  <span className="cell"><PikaIcon icon={GROUP_ICONS[group]} size={20} /></span>
                </a>
              );
            })}
          </nav>
        )}
      </div>
      <div className="band">
        {!orders.length && (
          <div className="card empty">
            <PikaIcon icon={Package01Icon} size={48} />
            <p>No orders yet. Share your link.</p>
            <CopyLink />
          </div>
        )}
        {orders.length > 0 && GROUPS.map((group) => {
          const list = orders.filter((o) => SELLER_STATE[o.metadata.status].group === group);
          return (
            <section key={group} id={anchor(group)}>
              <h2 className="caption"><PikaIcon icon={GROUP_ICONS[group]} size={20} />{group} <span className="count">{list.length}</span></h2>
              {!list.length && <p className="card muted">Nothing here.</p>}
              <ul className="orders">
                {list.map((o) => {
                  const { text, tag } = SELLER_STATE[o.metadata.status];
                  return (
                    <li key={o.id}>
                      <a className="card" href={`/seller/order/${o.id}?t=${o.metadata.seller_token}`}>
                        <span className={`tag ${tag}`}><PikaIcon icon={GROUP_ICONS[group]} size={16} />{text}</span>
                        <strong>#{code(o)} · {qtyOf(o)} {qtyOf(o) === 1 ? 'lamp' : 'lamps'}</strong>
                        <span className="thumbs">
                          {o.metadata.photos
                            ? o.metadata.photos.split(',').map((photo, i) => <img key={i} src={lampSrc(photo)} alt="" />)
                            : <span className="ico"><PikaIcon icon={Package01Icon} size={24} /></span>}
                        </span>
                        <span className="go"><PikaIcon icon={ChevronRightIcon} size={20} /></span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}

import { PikaIcon } from '@pikaicons/react';
import { ArrowRightIcon, ShieldCheckIcon } from '@pikaicons/core-free';
import { MAX_QTY, seal } from '../lib/money.js';
import OrderForm from './order-form.js';
import { TopBar, lampSrc } from './bits.js';

export default function Home() {
  return (
    <main className="page">
      <TopBar context="Shop">
        <a className="cta" href="/seller">View as workshop<PikaIcon icon={ArrowRightIcon} size={20} /></a>
      </TopBar>
      <div className="intro home">
        <h1>Pay 30% now.</h1>
        <p className="lede">See your real pieces before you pay in full.</p>
      </div>
      <div className="band">
        <div className="shop">
          <article className="card showcase">
            <span className="cat">Table lamp</span>
            <h2>Hand-finished brass table lamp</h2>
            <p className="muted">Noor Brass Works, Moradabad</p>
            <img className="photo" src={lampSrc(1)} alt="Hand-finished brass table lamp" />
          </article>
          <OrderForm />
        </div>
        <h2 className="caption"><PikaIcon icon={ShieldCheckIcon} size={20} />Every lamp gets its own numbered seal</h2>
        <ul className="strip">
          {Array.from({ length: MAX_QTY }, (_, i) => (
            <li className="card" key={i}>
              <span className="cat">{seal(i)}</span>
              <h3>Lamp {i + 1}</h3>
              <img className="photo" src={lampSrc(i + 1)} alt="" />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

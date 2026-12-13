import { PikaIcon } from '@pikaicons/react';
import { ArrowRightIcon, CheckTickCircleIcon } from '@pikaicons/core-free';
import OrderForm from './order-form.js';
import { TopBar, lampSrc } from './bits.js';

const COVER = [
  ['Approve the real thing', 'You see a photo of each actual lamp before the 40% is charged.'],
  ['Rejected lamps are refunded', 'That lamp’s deposit goes back to your card.'],
  ['40% only at pickup', 'Charged when the courier collects the lamps you approved.'],
  ['30% after delivery', 'Charged after the box reaches you.'],
];

export default function Home() {
  return (
    <main className="page">
      <TopBar>
        <a className="cta" href="/seller">View as workshop<PikaIcon icon={ArrowRightIcon} size={20} /></a>
      </TopBar>
      <section className="marquee">
        <div className="tiles" aria-hidden="true">
          {[4, 1, 2, 3].map((n) => <img key={n} src={lampSrc(n)} alt="" />)}
        </div>
        <div className="over">
          <p>Brass table lamps from Moradabad. Approve a photo of yours before you pay in full.</p>
          <h1>See it first.</h1>
          <a className="btn" href="#order">Order<PikaIcon icon={ArrowRightIcon} size={18} /></a>
        </div>
      </section>
      <section className="hero" id="order">
        <figure className="hero-shot">
          <img src={lampSrc(1)} alt="Hand-finished brass table lamp" />
        </figure>
        <div className="hero-copy">
          <p className="cat">Noor Brass Works · Moradabad</p>
          <h2>Hand-finished brass table lamp</h2>
          <p className="lede">You approve a photo of every piece. Reject one and its deposit comes back.</p>
          <OrderForm />
        </div>
      </section>
      <section className="cover">
        <h2>Most of your money moves only after you’ve seen your lamp.</h2>
        <ul>
          {COVER.map(([title, text]) => (
            <li key={title}><PikaIcon icon={CheckTickCircleIcon} size={22} /><strong>{title}</strong><span>{text}</span></li>
          ))}
        </ul>
      </section>
    </main>
  );
}

import Image from 'next/image';
import { PikaIcon } from '@pikaicons/react';
import {
  ArrowDownIcon, ArrowRightIcon, BriefcaseJobIcon, CameraIcon,
  CheckTickCircleIcon, CreditCardIcon, EyeOnIcon, Package01Icon,
  PlusIcon, ShoppingCartIcon, TruckIcon,
} from '@pikaicons/core-free';
import { CHECK_FEE, amounts, usd } from '../lib/money.js';
import { lampSrc } from './bits.js';
import OrderForm from './order-form.js';
import PhotoCheckExample from './photo-check-example.js';
import './landing.css';

export const metadata = {
  title: 'Dekho | See your order before you pay in full',
  description: 'Dekho helps shops buy from overseas workshops with photos of each finished piece, item-by-item approval, and three payments tied to the order.',
};

const steps = [
  { icon: CreditCardIcon, value: '30%', title: 'Place your order', detail: 'Pay a deposit so the workshop can start making your order.' },
  { icon: CameraIcon, value: 'Photo check', title: 'See each finished piece', detail: 'Approve or reject items one by one. Get the deposit back on anything you reject.' },
  { icon: TruckIcon, value: '40%', title: 'At courier pickup', detail: 'Your saved card is charged for the approved pieces when the courier collects them.' },
  { icon: Package01Icon, value: '30%', title: 'After delivery', detail: 'Pay the balance when you confirm delivery, or after a 72-hour window.' },
];

const questions = [
  {
    title: 'What does the photo check cost?',
    detail: `The first photo check on each order is free. After that, Dekho charges the buyer ${usd(CHECK_FEE)} per piece reviewed, including pieces they reject. Stripe bills this fee separately.`,
  },
  {
    title: 'What if I miss the photo review window?',
    detail: 'The order treats all pieces as approved after 72 hours. If the workshop misses its photo deadline, the full deposit is refunded. Both deadlines are simulated in the demo.',
  },
  {
    title: 'How do I check what arrives?',
    detail: 'The review shows a seal number alongside each piece. The workshop records the box seal and weight at dispatch so the buyer has something to compare against at delivery.',
  },
  {
    title: 'Is the demo a real purchase?',
    detail: 'The demo uses Stripe test mode and a fictional workshop. The photos are samples, and pickup, delivery, and timers are simulated. No real payment or shipment takes place.',
  },
];

function Brand() {
  return (
    <a className="landing-brand" href="/" aria-label="Dekho home">
      <span><PikaIcon icon={EyeOnIcon} size={23} aria-hidden="true" /></span>
      Dekho
    </a>
  );
}

function OrderShowcase() {
  const deposit = amounts(4).deposit;
  const approved = amounts(3);

  return (
    <ol className="landing-wrap landing-showcase" aria-label="Example order from deposit to delivery">
      <li>
        <div className="landing-showcase-frame landing-deposit-panel">
          <div className="landing-payment-card">
            <p className="landing-payment-label"><PikaIcon icon={CreditCardIcon} size={17} aria-hidden="true" /> Deposit</p>
            <strong className="landing-payment-amount">{usd(deposit)}</strong>
            <div className="landing-payment-footer">
              <span>4 brass lamps</span>
              <span className="landing-paid"><PikaIcon icon={CheckTickCircleIcon} size={15} aria-hidden="true" /> Paid</span>
            </div>
          </div>
        </div>
        <p className="landing-showcase-label">Put down a deposit</p>
      </li>
      <li>
        <figure className="landing-showcase-frame landing-hero-visual">
          <Image
            src="/workshop-hero.webp"
            alt="Illustration of a brassworker inspecting a table lamp at a workbench"
            fill
            preload
            sizes="(max-width: 680px) 92vw, (max-width: 1370px) 38vw, 530px"
          />
          <figcaption className="landing-hero-caption">
            <PikaIcon icon={CheckTickCircleIcon} size={20} aria-hidden="true" />
            <span><strong>3 of 4 lamps approved</strong><small>{usd(deposit - approved.deposit)} deposit refund</small></span>
          </figcaption>
        </figure>
        <p className="landing-showcase-label">Review each finished piece</p>
      </li>
      <li>
        <div className="landing-showcase-frame landing-balance-panel">
          <div className="landing-payment-card">
            <p className="landing-payment-label"><PikaIcon icon={Package01Icon} size={17} aria-hidden="true" /> Remaining payments</p>
            <dl className="landing-payment-stages">
              <div><dt>At pickup</dt><dd>{usd(approved.pickup)}</dd></div>
              <div><dt>After delivery</dt><dd>{usd(approved.delivery)}</dd></div>
            </dl>
          </div>
        </div>
        <p className="landing-showcase-label">Pay as it ships and arrives</p>
      </li>
    </ol>
  );
}

export default function Home() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-wrap landing-header-inner">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="#why">Why Dekho</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="landing-header-actions">
            <a className="landing-workshop-link" href="/seller">Workshop</a>
            <a className="landing-button landing-button-small" href="#order">
              Try the demo <PikaIcon icon={ArrowRightIcon} size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-wrap landing-hero-copy">
            <div>
              <p className="landing-kicker"><span aria-hidden="true" />Cross-border orders</p>
              <h1 id="landing-title">See your order <span>before you pay in full.</span></h1>
            </div>
            <div className="landing-hero-details">
              <p className="landing-lede">Buy directly from overseas workshops. Pay a deposit, approve photos of the pieces made for you, and pay the rest at pickup and delivery.</p>
              <div className="landing-actions">
                <a className="landing-button" href="#order">
                  Try a demo order <PikaIcon icon={ArrowRightIcon} size={16} aria-hidden="true" />
                </a>
                <a className="landing-button landing-button-secondary" href="#how">
                  How it works <PikaIcon icon={ArrowDownIcon} size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <OrderShowcase />
        </section>

        <section id="why" className="landing-problem" aria-labelledby="problem-title">
          <div className="landing-wrap landing-problem-grid">
            <div>
              <h2 id="problem-title">The first order is the hardest.</h2>
              <p className="landing-section-copy">When a shop and a workshop have never worked together, each side is being asked to go first.</p>
            </div>
            <div className="landing-audiences">
              <article>
                <span className="landing-icon"><PikaIcon icon={ShoppingCartIcon} size={23} aria-hidden="true" /></span>
                <div>
                  <h3>For shops buying abroad</h3>
                  <p>Paying in full upfront means committing before you’ve seen what the workshop actually made for you.</p>
                </div>
              </article>
              <article>
                <span className="landing-icon"><PikaIcon icon={BriefcaseJobIcon} size={23} aria-hidden="true" /></span>
                <div>
                  <h3>For workshops making the order</h3>
                  <p>Materials and labour cost money before anything ships. The buyer’s deposit helps cover those costs.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="how" className="landing-flow" aria-labelledby="flow-title">
          <div className="landing-wrap">
            <h2 id="flow-title">Four steps. Three payments.</h2>
            <p className="landing-section-copy">Approve the pieces you want, then pay for them at pickup and delivery.</p>
            <ol className="landing-steps">
              {steps.map(({ icon, value, title, detail }) => (
                <li key={title}>
                  <span className="landing-step-icon"><PikaIcon icon={icon} size={23} aria-hidden="true" /></span>
                  <p className="landing-step-value">{value}</p>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="landing-wrap landing-example" aria-labelledby="example-title">
          <div className="landing-example-heading">
            <p className="landing-kicker"><span aria-hidden="true" />Interactive example</p>
            <h2 id="example-title">One rejected lamp changes the bill.</h2>
            <p className="landing-section-copy">Say you order four $50 lamps from Moradabad, India, and pay a $60 deposit. Select a lamp below to see how approval, rejection, and refunds affect the bill.</p>
          </div>
          <PhotoCheckExample photos={[1, 2, 3, 4].map(lampSrc)} />
        </section>

        <section id="order" className="landing-order" aria-labelledby="demo-title">
          <div className="landing-wrap landing-order-grid">
            <figure className="landing-order-visual">
              <Image src={lampSrc(1)} alt="Sample brass table lamp" fill sizes="(max-width: 820px) 92vw, 560px" />
              <figcaption><strong>Hand-finished brass table lamp</strong><span>Noor Brass Works · Moradabad, India</span></figcaption>
            </figure>
            <div className="landing-order-card">
              <p className="landing-kicker"><span aria-hidden="true" />Stripe test mode</p>
              <h2 id="demo-title">Place a demo order.</h2>
              <p>Go through checkout as a buyer. Use Stripe test card <span className="landing-test-card">4242 4242 4242 4242</span>, any future expiry, and any three-digit CVC.</p>
              <OrderForm />
              <a className="landing-text-link" href="/seller">Open the workshop dashboard <PikaIcon icon={ArrowRightIcon} size={17} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section id="faq" className="landing-wrap landing-faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Common questions</h2>
          <div>
            {questions.map(({ title, detail }) => (
              <details key={title}>
                <summary>{title}<PikaIcon icon={PlusIcon} size={19} aria-hidden="true" /></summary>
                <p>{detail}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-wrap landing-footer-inner">
          <Brand />
          <nav aria-label="Footer navigation">
            <a href="#how">How it works</a>
            <a href="#order">Try the demo</a>
            <a href="/seller">Workshop dashboard</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

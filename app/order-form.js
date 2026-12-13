'use client';

import { useState } from 'react';
import { PikaIcon } from '@pikaicons/react';
import { CreditCardIcon, InformationCircleIcon, LockCloseIcon, MinusIcon, Package01Icon, PlusIcon, TruckIcon } from '@pikaicons/core-free';
import { startOrder } from './actions.js';
import { CHECK_FEE, LAMP_PRICE, MAX_QTY, amounts, usd } from '../lib/money.js';
import { Submit } from './ui.js';

export default function OrderForm() {
  const [qty, setQty] = useState(MAX_QTY);
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const due = amounts(qty);
  return (
    <form className="card form" action={startOrder}>
      <h2>Your order</h2>
      <p className="price">{usd(LAMP_PRICE)} each</p>
      <p className="muted note"><PikaIcon icon={InformationCircleIcon} size={20} />Ships to the US, UK, Canada, Australia and the UAE. You pay import duty.</p>
      <p className="muted">Plus a {usd(CHECK_FEE)} check fee for each lamp you review.</p>
      <div className="field">
        <span id="qty">Quantity</span>
        <div className="stepper" role="group" aria-labelledby="qty">
          <button type="button" className="btn" aria-label="One fewer" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><PikaIcon icon={MinusIcon} size={20} /></button>
          <output>{qty}</output>
          <button type="button" className="btn" aria-label="One more" disabled={qty >= MAX_QTY} onClick={() => setQty(qty + 1)}><PikaIcon icon={PlusIcon} size={20} /></button>
        </div>
        <input type="hidden" name="qty" value={qty} />
      </div>
      <dl className="split">
        <div><dt>Today</dt><dd>{usd(due.deposit)}<span className="cell"><PikaIcon icon={CreditCardIcon} size={20} /></span></dd></div>
        <div><dt>At pickup</dt><dd>{usd(due.pickup)}<span className="cell"><PikaIcon icon={TruckIcon} size={20} /></span></dd></div>
        <div><dt>After delivery</dt><dd>{usd(due.delivery)}<span className="cell"><PikaIcon icon={Package01Icon} size={20} /></span></dd></div>
      </dl>
      <div className="field">
        <label htmlFor="email">Your email</label>
        <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <label className="check">
        <input type="checkbox" name="agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        {' '}I agree my card is saved and charged 40% at pickup, 30% after delivery, and {usd(CHECK_FEE)} for each lamp I review.
      </label>
      <Submit busy="Opening payment…" disabled={!agree}><PikaIcon icon={LockCloseIcon} size={20} />Pay {usd(due.deposit)} deposit</Submit>
    </form>
  );
}

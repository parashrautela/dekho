'use client';

import Image from 'next/image';
import { useState } from 'react';
import { PikaIcon } from '@pikaicons/react';
import { CheckTickCircleIcon, MultipleCrossCancelCircleIcon } from '@pikaicons/core-free';
import { CHECK_FEE, amounts, usd } from '../lib/money.js';

export default function PhotoCheckExample({ photos }) {
  const [approved, setApproved] = useState(() => photos.map((_, i) => i < photos.length - 1));
  const count = approved.filter(Boolean).length;
  const due = amounts(count);
  const refund = amounts(photos.length).deposit - due.deposit;

  function toggleLamp(index) {
    setApproved((current) => current.map((choice, i) => i === index ? !choice : choice));
  }

  return (
    <div className="landing-preview">
      <div className="landing-preview-photos">
        <h3>Review your lamps</h3>
        <ul>
          {photos.map((src, i) => (
            <li key={src}>
              <button type="button" aria-pressed={approved[i]} aria-label={`Approve lamp ${i + 1}`} onClick={() => toggleLamp(i)}>
                <span className="landing-preview-image">
                  <Image src={src} alt="" fill sizes="(max-width: 520px) 42vw, (max-width: 820px) 21vw, 182px" />
                </span>
                <span className="landing-preview-label">
                  <strong>Lamp {i + 1}</strong>
                  <span className="landing-verdict">
                    <PikaIcon icon={approved[i] ? CheckTickCircleIcon : MultipleCrossCancelCircleIcon} size={15} aria-hidden="true" />
                    {approved[i] ? 'Approved' : 'Rejected'}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="landing-preview-receipt" aria-live="polite" aria-atomic="true">
        <h3>Your order total</h3>
        <p>{count} of {photos.length} lamps approved</p>
        <dl>
          <div><dt>Deposit refund</dt><dd>{usd(refund)}</dd></div>
          <div><dt>At pickup</dt><dd>{usd(due.pickup)}</dd></div>
          <div><dt>After delivery</dt><dd>{usd(due.delivery)}</dd></div>
          <div className="landing-preview-total"><dt>Lamp total</dt><dd>{usd(due.total)}</dd></div>
          <div><dt>Photo checks (first free)</dt><dd>{usd((photos.length - 1) * CHECK_FEE)}</dd></div>
        </dl>
      </div>
    </div>
  );
}

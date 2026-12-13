'use client';

import { useState } from 'react';
import { PikaIcon } from '@pikaicons/react';
import { CameraIcon, CheckTickCircleIcon, CheckTickCircleSolidIcon, MultipleCrossCancelCircleIcon, MultipleCrossCancelCircleSolidIcon } from '@pikaicons/core-free';
import { confirmReview } from '../../actions.js';
import { PRICE, REASONS, seal, usd } from '../../../lib/money.js';
import { Submit } from '../../ui.js';
import { Head, lampSrc } from '../../bits.js';

export default function ReviewForm({ id, t, photos }) {
  const [lamps, setLamps] = useState(() => photos.map(() => ({ verdict: '', reason: '' })));
  const set = (i, change) => setLamps(lamps.map((lamp, j) => (j === i ? { ...lamp, ...change } : lamp)));
  const value = (lamp) => (lamp.verdict === 'ok' ? 'ok' : lamp.verdict && lamp.reason);
  const approved = lamps.filter((l) => l.verdict === 'ok').length;
  const rejected = lamps.filter((l) => l.verdict === 'no').length;
  const checked = lamps.filter(value).length;
  const needsReason = lamps.some((l) => l.verdict === 'no' && !l.reason);
  return (
    <form className="review" action={confirmReview}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="t" value={t} />
      <div className="caption">
        <Head icon={CameraIcon}>Check your {photos.length === 1 ? 'lamp' : `${photos.length} lamps`}</Head>
      </div>
      <div className="lamps">
        {lamps.map((lamp, i) => (
          <fieldset className={`card lamp ${lamp.verdict}`} key={i}>
            <legend><span className="name">Lamp {i + 1}</span><span className="sr"> · </span><span className="cat">seal {seal(i)}</span></legend>
            <div className="shot">
              <img className="photo" src={lampSrc(photos[i])} alt={`Lamp ${i + 1}`} />
              {lamp.verdict && (
                <span className="stamp" key={lamp.verdict} aria-hidden="true">
                  <PikaIcon icon={lamp.verdict === 'ok' ? CheckTickCircleSolidIcon : MultipleCrossCancelCircleSolidIcon} size={20} />
                  {lamp.verdict === 'ok' ? 'Approved' : 'Rejected'}
                </span>
              )}
            </div>
            <div className="row">
              <label className="choice"><input type="radio" name={`l${i}`} onChange={() => set(i, { verdict: 'ok' })} />Approve<span className="cell"><PikaIcon icon={lamp.verdict === 'ok' ? CheckTickCircleSolidIcon : CheckTickCircleIcon} size={20} /></span></label>
              <label className="choice"><input type="radio" name={`l${i}`} onChange={() => set(i, { verdict: 'no' })} />Reject<span className="cell"><PikaIcon icon={lamp.verdict === 'no' ? MultipleCrossCancelCircleSolidIcon : MultipleCrossCancelCircleIcon} size={20} /></span></label>
            </div>
            {lamp.verdict === 'no' && (
              <div className="field">
                <label htmlFor={`r${i}`}>Reason</label>
                <select id={`r${i}`} value={lamp.reason} onChange={(e) => set(i, { reason: e.target.value })}>
                  <option value="">Choose a reason</option>
                  {Object.entries(REASONS).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                </select>
              </div>
            )}
            <input type="hidden" name="choice" value={value(lamp)} />
          </fieldset>
        ))}
      </div>
      <div className={approved || rejected ? 'confirm live' : 'confirm'}>
        <p className="muted" aria-live="polite">{checked} of {lamps.length} checked{needsReason && '. Choose a reason for each rejected lamp.'}</p>
        <dl className="sum">
          <div><dt>At pickup</dt><dd>{usd(approved * PRICE.pickup)}</dd></div>
          <div><dt>After delivery</dt><dd>{usd(approved * PRICE.delivery)}</dd></div>
          <div><dt>Refund now</dt><dd>{usd(rejected * PRICE.deposit)}</dd></div>
        </dl>
        <Submit disabled={!lamps.every(value)}>Confirm review</Submit>
      </div>
    </form>
  );
}

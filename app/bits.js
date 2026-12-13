// Presentation pieces shared by server and client screens.
import { PikaIcon } from '@pikaicons/react';
import { ClockIcon, CheckTickCircleSolidIcon, MultipleCrossCancelCircleSolidIcon } from '@pikaicons/core-free';
import { REASONS, seal } from '../lib/money.js';

// next.config.mjs lists which real photos exist; the drawing is the fallback.
export const lampSrc = (n) => `/lamps/lamp${n}.${process.env.LAMP_JPGS?.includes(n) ? 'jpg' : 'svg'}`;

// Film-studio header: context left, wordmark centred, the page's one link right.
export function TopBar({ context, children }) {
  return (
    <header className="top">
      <span className="seg">{context || 'Made in Moradabad'}</span>
      <a className="brand" href="/" aria-label="Dekho home">Dekho</a>
      <span className="end">{children}</span>
    </header>
  );
}

export function Head({ icon, children }) {
  return <h2 className="head"><span className="ico"><PikaIcon icon={icon} size={20} /></span>{children}</h2>;
}

// One card per lamp, with the buyer's verdict written under it.
export function LampStrip({ photos, review }) {
  return (
    <ul className="strip">
      {photos.map((photo, i) => {
        const verdict = review[i];
        const [icon, text] = !verdict ? [ClockIcon, 'Not checked yet']
          : verdict === 'ok' ? [CheckTickCircleSolidIcon, 'Approved']
            : [MultipleCrossCancelCircleSolidIcon, `Rejected: ${REASONS[verdict]}`];
        return (
          <li key={i} className={verdict && verdict !== 'ok' ? 'card out' : 'card'}>
            <span className="cat">{seal(i)}</span>
            <h3>Lamp {i + 1}</h3>
            <img className="photo" src={lampSrc(photo)} alt="" />
            <strong className="verdict"><PikaIcon icon={icon} size={16} /> {text}</strong>
          </li>
        );
      })}
    </ul>
  );
}

// Presentation pieces shared by server and client screens.
import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, ClockIcon, CheckTickCircleSolidIcon, MultipleCrossCancelCircleSolidIcon } from '@pikaicons/core-free';
import { REASONS, seal, usd } from '../lib/money.js';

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

// Every Stripe object behind this order, straight from the API.
export function StripeTrail({ rows }) {
  if (!rows.length) return null;
  return (
    <section className="card trail" aria-label="Stripe trail">
      <h2>Behind this order: Stripe</h2>
      <ul>
        {rows.map(([product, what, id, link]) => (
          <li key={id}>
            <strong>{product}</strong>
            <span>{what}</span>
            {link ? <a href={link} target="_blank" rel="noreferrer">{id.slice(0, 18)}…</a> : <code>{id.slice(0, 18)}…</code>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// The two sides of the product. Always shows where you are; links to the other side.
export function RoleSwitch({ role, buyer, seller }) {
  return (
    <nav className="switch" aria-label="Switch view">
      {[['Buyer', buyer], ['Workshop', seller]].map(([name, href]) => (
        name === role
          ? <span key={name} aria-current="page">{name}</span>
          : href && <a key={name} href={href}>{name}</a>
      ))}
    </nav>
  );
}

export function Stages({ stages }) {
  const next = stages.findIndex(([, , done, failed]) => !done && !failed);
  return (
    <ol className="stages" aria-label="Payment in three parts">
      {stages.map(([when, amount, done, failed], i) => {
        const [name, word, icon] = done ? ['paid', 'Paid', CheckTickCircleSolidIcon]
          : failed ? ['due', 'Due', AlertTriangleIcon]
            : i === next ? ['next', 'Next', ClockIcon] : ['later', 'Later', null];
        return (
          <li key={when} className={name}>
            <strong>{icon && <PikaIcon icon={icon} size={16} />} {word}</strong>
            <b>{usd(amount)}</b>
            <span>{when}</span>
          </li>
        );
      })}
    </ol>
  );
}

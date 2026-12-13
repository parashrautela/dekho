import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, HomeIcon } from '@pikaicons/core-free';
import { TopBar } from './bits.js';

export default function NotFound() {
  return (
    <main className="page">
      <TopBar />
      <div className="intro state">
        <div role="alert">
          <span className="ico"><PikaIcon icon={AlertTriangleIcon} size={24} /></span>
          <h1>Wrong link.</h1>
          <p className="muted">This order link or token does not work.</p>
        </div>
        <a className="btn primary" href="/"><PikaIcon icon={HomeIcon} size={20} />Go to the start</a>
      </div>
    </main>
  );
}

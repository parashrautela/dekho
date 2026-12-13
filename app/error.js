'use client';

import { PikaIcon } from '@pikaicons/react';
import { AlertTriangleIcon, RefreshIcon } from '@pikaicons/core-free';
import { TopBar } from './bits.js';

export default function ErrorPage() {
  return (
    <main className="page">
      <TopBar />
      <div className="intro state">
        <div role="alert">
          <span className="ico"><PikaIcon icon={AlertTriangleIcon} size={24} /></span>
          <h1>Error.</h1>
          <p className="muted">Payment service didn&apos;t answer. Try again.</p>
        </div>
        <button className="btn primary" onClick={() => window.location.reload()}><PikaIcon icon={RefreshIcon} size={20} />Try again</button>
      </div>
    </main>
  );
}

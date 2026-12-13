import { TopBar } from './bits.js';

export default function Loading() {
  return (
    <main className="page">
      <TopBar />
      <div className="intro state"><p className="banner loading" role="status">Loading…</p></div>
    </main>
  );
}

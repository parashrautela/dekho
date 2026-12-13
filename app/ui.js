'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { PikaIcon } from '@pikaicons/react';
import { CopyIcon, CopyCopiedIcon } from '@pikaicons/core-free';
import { lampSrc } from './bits.js';

// One press only: off while its form is being submitted.
export function Submit({ children, busy = 'Working…', className = 'btn primary wide', disabled }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending || disabled} aria-busy={pending}>{pending ? busy : children}</button>;
}

export function Refresher() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

export function CopyLink({ url }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(url || window.location.origin);
    setCopied(true);
  };
  return (
    <button type="button" className="btn" onClick={copy}>
      <PikaIcon icon={copied ? CopyCopiedIcon : CopyIcon} size={20} />{copied ? 'Link copied' : 'Copy link'}
    </button>
  );
}

// The workshop's sample photo picker, with a preview of the chosen picture.
export function PhotoPick({ i }) {
  const [photo, setPhoto] = useState(i + 1);
  return (
    <>
      <img className="photo" src={lampSrc(photo)} alt="" />
      <div className="field">
        <label htmlFor={`p${i}`}>Sample photo</label>
        <select id={`p${i}`} name="photo" defaultValue={i + 1} onChange={(e) => setPhoto(e.target.value)}>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>Sample photo {n}</option>)}
        </select>
      </div>
    </>
  );
}

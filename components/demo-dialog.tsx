'use client';

import { useRef } from 'react';
import { CircleHelp, X } from 'lucide-react';

export function DemoDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="vy-button vy-button-ghost" onClick={() => dialog.current?.showModal()}><span className="vy-play-icon"><span aria-hidden="true">▶</span></span> Watch Demo</button>
    <dialog className="vy-demo-dialog" ref={dialog} aria-labelledby="vy-demo-title">
      <button type="button" className="vy-dialog-close" aria-label="Close dialog" onClick={() => dialog.current?.close()}><X size={18}/></button>
      <span className="vy-dialog-icon"><CircleHelp size={22}/></span>
      <span className="vy-eyebrow">A NOTE ABOUT THE PILOT</span>
      <h2 id="vy-demo-title">The VYDEORA walkthrough is coming soon.</h2>
      <p>Today, VYDEORA is piloting reviewed creator video listings and manually coordinated licensing. No automatic payments, services, templates or streaming features are live yet.</p>
      <button type="button" className="vy-button vy-button-primary" onClick={() => dialog.current?.close()}>Got it</button>
    </dialog>
  </>;
}

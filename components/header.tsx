'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { brandName } from '@/lib/brand';
import { AuthStatus } from '@/components/auth-status';
import { SellerEntry } from '@/components/seller-entry';

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return <header className="site-header vh-header">
    <div className="vh-header-inner">
      <Link href="/" className="vh-brand" aria-label={`${brandName} home`}>
        <span className="vh-brand-mark"><span>V</span><i>✳</i></span>
        <span className="vh-brand-type"><b>{brandName}</b><small>THE CREATOR EXCHANGE</small></span>
      </Link>
      <nav className="vh-nav" aria-label="Main navigation">
        <Link className={pathname === '/' ? 'active' : ''} href="/" aria-current={pathname === '/' ? 'page' : undefined}>Home</Link>
        <Link className={pathname.startsWith('/explore') ? 'active' : ''} href="/explore" aria-current={pathname.startsWith('/explore') ? 'page' : undefined}>Explore</Link>
        <Link className={pathname.startsWith('/licensing') ? 'active' : ''} href="/licensing" aria-current={pathname.startsWith('/licensing') ? 'page' : undefined}>Licensing</Link>
        <Link className={pathname.startsWith('/shorts-pass') ? 'active' : ''} href="/shorts-pass" aria-current={pathname.startsWith('/shorts-pass') ? 'page' : undefined}>Shorts Pass</Link>
        <Link className={pathname.startsWith('/dashboard') ? 'active' : ''} href="/dashboard" aria-current={pathname.startsWith('/dashboard') ? 'page' : undefined}>Workspace</Link>
      </nav>
      <div className="vh-header-actions"><AuthStatus /><SellerEntry /></div>
      <button className="vh-menu-button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
    </div>
    {open && <nav className="vh-mobile-nav" aria-label="Mobile navigation">
      <Link href="/" onClick={() => setOpen(false)}>Home</Link>
      <Link href="/explore" onClick={() => setOpen(false)}>Explore the exchange</Link>
      <Link href="/licensing" onClick={() => setOpen(false)}>Licensing</Link>
      <Link href="/shorts-pass" onClick={() => setOpen(false)}>Shorts Pass</Link>
      <Link href="/dashboard" onClick={() => setOpen(false)}>Workspace</Link>
      <AuthStatus onNavigate={() => setOpen(false)} />
      <SellerEntry onNavigate={() => setOpen(false)} />
    </nav>}
  </header>;
}

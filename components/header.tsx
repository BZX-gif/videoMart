'use client';

import Link from 'next/link';
import { Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { brandName } from '@/lib/brand';
import { AuthStatus } from '@/components/auth-status';
import { SellerEntry } from '@/components/seller-entry';
import { isActivePath } from '@/lib/navigation';

const navigation = [
  { label: 'Home', href: '/', activeOn: ['/'] },
  { label: 'Explore', href: '/explore', activeOn: ['/explore', '/listing', '/creators'] },
  { label: 'Licensing', href: '/licensing', activeOn: ['/licensing'] },
  { label: 'Shorts Pass', href: '/shorts-pass', activeOn: ['/shorts-pass'] },
  { label: 'Workspace', href: '/dashboard', activeOn: ['/dashboard', '/buyer', '/seller', '/orders', '/admin'] },
] as const;

export function Header() {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  // Tying menu state to the current route also closes it on browser back/forward.
  const open = openPath !== null && openPath === pathname;

  return <header className="site-header vh-header">
    <div className="vh-header-inner">
      <Link href="/" className="vh-brand" aria-label={`${brandName} home`}>
        <span className="vh-brand-mark"><span>V</span></span>
        <span className="vh-brand-type"><b>{brandName}</b><small>THE CREATOR EXCHANGE</small></span>
      </Link>
      <nav className="vh-nav" aria-label="Main navigation">
        {navigation.map(({ label, href, activeOn }) => {
          const active = isActivePath(pathname, activeOn);
          return <Link key={href} href={href} className={`vh-nav-link${active ? ' is-active' : ''}`} aria-current={active ? (pathname === href ? 'page' : 'location') : undefined}>{label}</Link>;
        })}
      </nav>
      <form className="vision-header-search" action="/explore"><Search size={16}/><input name="q" type="search" aria-label="Search videos" placeholder="Search videos..." /></form><div className="vh-header-actions"><AuthStatus /><SellerEntry /></div>
      <button
        className="vh-menu-button"
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="vh-mobile-navigation"
        onClick={() => setOpenPath(open ? null : pathname ?? '__unknown_route__')}
      >{open ? <X size={19} /> : <Menu size={19} />}</button>
    </div>
    {open && <nav id="vh-mobile-navigation" className="vh-mobile-nav" aria-label="Mobile navigation">
      {navigation.map(({ label, href, activeOn }) => {
        const active = isActivePath(pathname, activeOn);
        return <Link key={href} href={href} className={`vh-nav-link${active ? ' is-active' : ''}`} aria-current={active ? (pathname === href ? 'page' : 'location') : undefined} onClick={() => setOpenPath(null)}>{label === 'Explore' ? 'Explore the exchange' : label}</Link>;
      })}
      <AuthStatus onNavigate={() => setOpenPath(null)} />
      <SellerEntry onNavigate={() => setOpenPath(null)} />
    </nav>}
  </header>;
}

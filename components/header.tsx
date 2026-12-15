'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Globe2, Menu, Search, X } from 'lucide-react';
import { brandName } from '@/lib/brand';
import { AuthStatus } from '@/components/auth-status';
import { SellerEntry } from '@/components/seller-entry';
import { isActivePath } from '@/lib/navigation';

const navigation = [
  { label: 'Creators', href: '/creators', activeOn: ['/creators'] },
  { label: 'Services', href: '/licensing', activeOn: ['/licensing'] },
  { label: 'Templates', href: '/shorts-pass', activeOn: ['/shorts-pass'] },
  { label: 'Cart', href: '/cart', activeOn: ['/cart', '/checkout'] },
] as const;
const exploreLinks = [
  { label: 'Explore marketplace', href: '/explore' },
  { label: 'Original videos', href: '/explore?platform=youtube' },
  { label: 'Instagram-ready content', href: '/explore?platform=instagram' },
];

function Brand() {
  return <Link href="/" className="vh-brand" aria-label={`${brandName} home`}>
    <span className="vy-logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 5h7l5 15 5-15h7L19 27h-6L4 5Z"/><path d="M9 5h3l4 12 4-12h3"/></svg></span>
    <span className="vh-brand-type"><b>{brandName}</b><small>CREATE WITHOUT LIMITS</small></span>
  </Link>;
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const pathname = usePathname() || '/';
  const close = () => setMobileOpen(false);

  return <header className="site-header vh-header vy-header">
    <div className="vh-header-inner">
      <Brand />
      <nav className="vh-nav" aria-label="Main navigation">
        <details className="vy-explore-menu">
          <summary className={`vh-nav-link${isActivePath(pathname, ['/explore', '/listing']) ? ' is-active' : ''}`}>Explore <ChevronDown size={13}/></summary>
          <div className="vy-explore-popover">{exploreLinks.map(item => <Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={14}/></Link>)}</div>
        </details>
        {navigation.map(({ label, href, activeOn }) => {
          const active = isActivePath(pathname, activeOn);
          return <Link key={label} href={href} className={`vh-nav-link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>{label}</Link>;
        })}
      </nav>
      <form className="vision-header-search vy-header-search" action="/explore" role="search">
        <Search size={16} aria-hidden="true"/><input name="q" type="search" aria-label="Search the marketplace" placeholder="Search videos, creators..." />
      </form>
      <div className="vy-header-right">
        <details className="vy-language" open={languageOpen} onToggle={event => setLanguageOpen((event.currentTarget as HTMLDetailsElement).open)}>
          <summary aria-label="Language, English selected"><Globe2 size={17}/><span>EN</span></summary>
          <div className="vy-language-popover"><b>Language</b><span>English <i>Current</i></span><small>More languages are coming soon.</small></div>
        </details>
        <div className="vh-header-actions"><AuthStatus/><SellerEntry/></div>
      </div>
      <button className="vh-menu-button vy-menu-button" type="button" aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileOpen} aria-controls="vy-mobile-navigation" onClick={() => setMobileOpen(value => !value)}>{mobileOpen ? <X size={19}/> : <Menu size={19}/>}</button>
    </div>
    {mobileOpen && <nav id="vy-mobile-navigation" className="vh-mobile-nav vy-mobile-nav" aria-label="Mobile navigation">
      <Link href="/explore" className="vh-nav-link" onClick={close}>Explore marketplace</Link>
      {navigation.map(({ label, href, activeOn }) => <Link key={label} href={href} className={`vh-nav-link${isActivePath(pathname, activeOn) ? ' is-active' : ''}`} onClick={close}>{label}</Link>)}
      <form className="vision-header-search vy-mobile-search" action="/explore"><Search size={16}/><input name="q" type="search" placeholder="Search videos, creators..." aria-label="Search the marketplace"/></form>
      <div className="vy-mobile-auth"><AuthStatus onNavigate={close}/><SellerEntry onNavigate={close}/></div>
    </nav>}
  </header>;
}

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, ChevronDown, Globe2, Menu, Search, X } from 'lucide-react';
import { brandName } from '@/lib/brand';
import { AuthStatus } from '@/components/auth-status';
import { SellerEntry } from '@/components/seller-entry';
import { isActivePath } from '@/lib/navigation';

const navigation = [
  { label: 'Home', href: '/', activeOn: ['/'] },
  { label: 'Creators', href: '/creators', activeOn: ['/creators'] },
  { label: 'Services', href: '/licensing', activeOn: ['/licensing'] },
  { label: 'Templates', href: '/shorts-pass', activeOn: ['/shorts-pass'] },
] as const;
const exploreLinks = [
  { label: 'Explore marketplace', href: '/explore' },
  { label: 'Original videos', href: '/explore?platform=youtube' },
  { label: 'Instagram-ready content', href: '/explore?platform=instagram' },
];

function Brand() {
  return <Link href="/" className="vh-brand" aria-label={`${brandName} home`}>
    <Image className="vy-brand-lockup" src="/images/vydeora-logo.png" alt="" width={268} height={80} priority />
  </Link>;
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const pathname = usePathname() || '/';
  const close = () => setMobileOpen(false);
  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    close();
    if (pathname === '/') {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return <header className="site-header vh-header vy-header">
    <div className="vh-header-inner">
      <Brand />
      <nav className="vh-nav" aria-label="Main navigation">
        <div className="vy-explore-menu">
          <button type="button" className={`vh-nav-link vy-explore-toggle${isActivePath(pathname, ['/explore', '/listing']) ? ' is-active' : ''}`} aria-expanded={exploreOpen} aria-controls="vy-explore-options" onClick={() => setExploreOpen(open => !open)}>Explore <ChevronDown size={13}/></button>
          {exploreOpen && <div className="vy-explore-popover" id="vy-explore-options">{exploreLinks.map(item => <Link key={item.href} href={item.href} onClick={() => setExploreOpen(false)}>{item.label}<ArrowUpRight size={14}/></Link>)}</div>}
        </div>
        {navigation.map(({ label, href, activeOn }) => {
          const active = isActivePath(pathname, activeOn);
          const className = `vh-nav-link${active ? ' is-active' : ''}`;
          return <Link key={label} href={href} className={className} aria-current={active ? 'page' : undefined} onClick={label === 'Home' ? handleHomeClick : undefined}>{label}</Link>;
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
      {navigation.map(({ label, href, activeOn }) => {
        const active = isActivePath(pathname, activeOn);
        const className = `vh-nav-link${active ? ' is-active' : ''}`;
        return <Link key={label} href={href} className={className} onClick={label === 'Home' ? handleHomeClick : close} aria-current={active ? 'page' : undefined}>{label}</Link>;
      })}
      <form className="vision-header-search vy-mobile-search" action="/explore"><Search size={16}/><input name="q" type="search" placeholder="Search videos, creators..." aria-label="Search the marketplace"/></form>
      <div className="vy-mobile-auth"><AuthStatus onNavigate={close}/><SellerEntry onNavigate={close}/></div>
    </nav>}
  </header>;
}

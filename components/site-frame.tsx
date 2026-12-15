'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Bookmark, CircleHelp, Clapperboard, CreditCard, FileCheck2, LayoutDashboard, Library, ListChecks, Settings2, ShieldCheck, UsersRound, Video } from 'lucide-react';
import type { ReactNode } from 'react';

const workspaceLinks = {
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/sellers', label: 'Creator reviews', icon: UsersRound },
    { href: '/admin/payments', label: 'Payment orders', icon: CreditCard },
    { href: '/admin#listings', label: 'Listing reviews', icon: ListChecks },
    { href: '/admin#copyright', label: 'Copyright reports', icon: ShieldCheck },
    { href: '/admin#audit', label: 'Audit trail', icon: FileCheck2 },
  ],
  seller: [
    { href: '/seller', label: 'Studio overview', icon: LayoutDashboard },
    { href: '/seller#listings', label: 'My videos', icon: Video },
    { href: '/seller#inquiries', label: 'Inquiries', icon: Clapperboard },
    { href: '/seller#earnings', label: 'Earnings & payouts', icon: CreditCard },
    { href: '/seller#profile', label: 'Creator profile', icon: Settings2 },
    { href: '/seller/new', label: 'Create a listing', icon: ArrowUpRight },
  ],
  buyer: [
    { href: '/buyer', label: 'My library', icon: LayoutDashboard },
    { href: '/buyer#favourites', label: 'Saved videos', icon: Bookmark },
    { href: '/buyer#inquiries', label: 'Inquiries', icon: Clapperboard },
    { href: '/buyer#purchases', label: 'Licences & delivery', icon: FileCheck2 },
    { href: '/buyer#transactions', label: 'Transactions', icon: CreditCard },
    { href: '/explore', label: 'Explore videos', icon: Library },
  ],
};

export function SiteFrame({ children }: { children: ReactNode }) {
  const path = usePathname() || '/';
  const workspace = path === '/admin' || path.startsWith('/admin/') ? 'admin' : path === '/seller' || path.startsWith('/seller/') ? 'seller' : path === '/buyer' || path.startsWith('/orders/') ? 'buyer' : null;
  const auth = ['/login', '/signup', '/forgot-password', '/reset-password'].includes(path);
  if (auth) return <main className="frame-auth"><div className="auth-story"><div className="auth-story-top"><span>VYDEORA / FOR THE MAKERS</span><span>✳</span></div><div><div className="auth-story-label">A PLACE FOR YOUR NEXT IDEA</div><h2>Every story<br />starts <em>somewhere.</em></h2><p>Join a space for original work, new perspectives, and the people who make them matter.</p></div><div className="auth-story-bottom"><span>INDEPENDENT CREATORS. ORIGINAL WORLDS.</span><span>01 / 01</span></div></div><div className="auth-content"><Link href="/" className="frame-back"><ArrowLeft size={15} /> Back to home</Link>{children}</div></main>;
  if (workspace) return <main className="workspace-frame"><aside className="workspace-sidebar"><div className="workspace-sidebar-title"><span>YOUR SPACE</span><strong>{workspace === 'admin' ? 'Operations' : workspace === 'seller' ? 'Creator studio' : 'Your library'}<i>✳</i></strong><p>{workspace === 'admin' ? 'A clear view of the marketplace.' : workspace === 'seller' ? 'Your work, all in one place.' : 'Everything you’re making, in one place.'}</p></div><nav aria-label="Workspace navigation">{workspaceLinks[workspace].map(({href,label,icon:Icon}) => <Link key={href} href={href} className={!href.includes('#') && path === href ? 'workspace-nav-active' : ''}><Icon size={17}/><span>{label}</span></Link>)}</nav><div className="workspace-sidebar-bottom"><Link href="/contact"><CircleHelp size={17}/> Need a hand?</Link><Link href="/explore">Back to marketplace <ArrowUpRight size={15}/></Link></div></aside><div className="workspace-content"><div className="workspace-topline"><span>VYDEORA / {workspace === 'admin' ? 'OPERATIONS' : workspace === 'seller' ? 'CREATOR STUDIO' : 'BUYER LIBRARY'}</span><span>YOUR SPACE TO CREATE ✳</span></div>{children}</div></main>;
  return <main>{children}</main>;
}

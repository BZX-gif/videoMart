import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { brandName } from '@/lib/brand';

export function Footer() {
  return <footer className="footer vh-footer">
    <div className="vh-footer-main">
      <div className="vh-footer-brand">
        <Link href="/" className="vh-brand vh-footer-wordmark"><span className="vy-logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 5h7l5 15 5-15h7L19 27h-6L4 5Z"/><path d="M9 5h3l4 12 4-12h3"/></svg></span><span className="vh-brand-type"><b>{brandName}</b><small>THE CREATOR EXCHANGE</small></span></Link>
        <p>Original gaming footage.<br />New stories, made by you.</p>
      </div>
      <div className="vh-footer-column"><span>DISCOVER</span><Link href="/explore">Explore the exchange</Link><Link href="/shorts-pass">Shorts Pass</Link><Link href="/licensing">How licensing works</Link></div>
      <div className="vh-footer-column"><span>THE DETAILS</span><Link href="/about">About VYDEORA</Link><Link href="/copyright">Copyright & takedown</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></div>
      <Link href="/contact" className="vh-footer-contact">Have a good idea?<br /><em>Let’s talk.</em><ArrowUpRight size={20} /></Link>
    </div>
    <div className="vh-footer-bottom"><span>© {new Date().getFullYear()} {brandName}. Independent creator marketplace.</span><span>BUILT FOR WHAT YOU MAKE NEXT <i>✳</i></span></div>
    <p className="vh-footer-disclaimer">Licensing content does not guarantee platform monetization, views, subscribers or freedom from third-party claims. Buyers and sellers remain responsible for compliance with applicable platform and publisher policies.</p>
  </footer>;
}

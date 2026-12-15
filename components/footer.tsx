import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { brandName } from '@/lib/brand';

export function Footer() {
  return <footer className="footer vh-footer">
    <div className="vh-footer-main">
      <div className="vh-footer-brand">
        <Link href="/" className="vh-brand vh-footer-wordmark" aria-label={`${brandName} home`}><Image className="vy-brand-lockup" src="/images/vydeora-logo.png" alt="" width={268} height={80}/></Link>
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

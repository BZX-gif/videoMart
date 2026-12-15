import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clapperboard, Layers3, Radio, Sparkles, Video } from 'lucide-react';
import { DemoDialog } from '@/components/demo-dialog';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';

const features = [
  { title: 'Video Editing Services', note: 'Service marketplace in development', href: '/licensing', icon: Clapperboard },
  { title: 'Templates & Presets', note: 'Templates are coming soon', href: '/shorts-pass', icon: Layers3 },
  { title: 'Creator Streaming', note: 'A live creator space is in development', href: '/shorts-pass', icon: Radio },
  { title: 'Digital Products', note: 'Explore creator-made videos', href: '/explore', icon: Sparkles },
];
const referenceMetrics = [
  ['2M+', 'Creators & buyers'],
  ['4.8/5', 'Platform rating'],
  ['10M+', 'Assets delivered'],
  ['Global', 'Trusted by creators worldwide'],
];

export default async function Home() {
  const { listings, configured, failed } = await getApprovedListings();
  return <div className="vy-home vy-homepage">
    <section className="vy-hero" aria-labelledby="home-title">
      <Image src="/images/vydeora-creator-hero.webp.png" alt="Creator in headphones in front of a luminous geometric V" fill priority sizes="100vw" className="vy-hero-image"/>
      <div className="vy-hero-shade" aria-hidden="true"/>
      <div className="vy-hero-content">
        <div className="vy-hero-copy">
          <span className="vy-eyebrow">CREATE · EDIT · STREAM · GROW</span>
          <h1 id="home-title">Create without<br/><em>limits.</em></h1>
          <p>The ultimate creator platform for editing services, premium templates, and more.</p>
          <div className="vy-hero-actions">
            <Link href="/explore" className="vy-button vy-button-primary">Explore Marketplace <ArrowRight size={17}/></Link>
            <DemoDialog/>
          </div>
          <div className="vy-hero-note"><span><span className="vy-live-dot"/> A creator-first exchange</span><span>Built for what you make next</span></div>
        </div>
        <div className="vy-feature-stack" aria-label="Explore VYDEORA features">
          {features.map(({ title, note, href, icon: Icon }) => <Link className="vy-feature-card" href={href} key={title}>
            <span className="vy-feature-icon"><Icon size={17}/></span><span className="vy-feature-copy"><b>{title}</b><small>{note}</small></span><ArrowUpRight size={15} className="vy-feature-arrow"/>
          </Link>)}
        </div>
      </div>
      <div className="vy-metrics-wrap">
        <div className="vy-metrics">
          {referenceMetrics.map(([value, label]) => <div className="vy-metric" key={label}><strong>{value}</strong><span>{label}</span></div>)}
        </div>
        <p className="vy-metric-disclaimer">Illustrative values from the visual reference only — not verified VYDEORA business statistics.</p>
      </div>
      <span className="vy-hero-index">VYDEORA / THE CREATOR EXCHANGE <i>01 — 04</i></span>
    </section>

    <section className="vy-market-section" aria-labelledby="market-title">
      <div className="vy-section-heading">
        <div><span className="vy-eyebrow">THE MARKETPLACE</span><h2 id="market-title">Made by creators.<br/><em>Ready for your next idea.</em></h2><p>Discover original creator-made videos and clear licensing, with every listing reviewed before it appears.</p></div>
        <Link href="/explore" className="vy-text-link">Explore marketplace <ArrowRight size={16}/></Link>
      </div>
      {listings.length ? <ListingGrid listings={listings.slice(0, 4)}/> : <div className="vy-market-empty">
        <span className="vy-empty-glyph"><Video size={22}/></span><div><span className="vy-eyebrow">{failed ? 'MARKETPLACE PAUSED' : configured ? 'THE FIRST DROP IS COMING' : 'CREATOR-MADE CONTENT'}</span><h3>{failed ? 'The marketplace is taking a moment.' : configured ? 'Every great story starts somewhere.' : 'A considered space for original work.'}</h3><p>{failed ? 'We could not load current listings. Please try again shortly.' : configured ? 'There are no approved listings yet. Apply to share your original work with the community.' : 'Marketplace listings appear here after the secure database connection is configured.'}</p></div><Link className="vy-button vy-button-ghost" href="/seller/apply">Share your work <ArrowUpRight size={15}/></Link>
      </div>}
      <div className="vy-section-foot"><span>Only approved listings are shown</span><Link href="/licensing">Understand licensing <ArrowUpRight size={14}/></Link></div>
    </section>

    <section className="vy-creator-section">
      <div className="vy-creator-picture"><Image src="/images/creator-workflow.webp" alt="A creative workspace with cinematic lighting" fill sizes="(max-width: 760px) 100vw, 50vw"/></div>
      <div className="vy-creator-copy"><span className="vy-eyebrow">FOR THE PEOPLE WHO MAKE</span><h2>Your work deserves<br/>a bigger <em>stage.</em></h2><p>Build your creator profile, share original content and connect with people looking for their next story. Applications and listings are reviewed before publication.</p><Link href="/seller/apply" className="vy-button vy-button-primary">Get started <ArrowRight size={17}/></Link></div>
    </section>

    <section className="vy-journey" aria-labelledby="journey-title">
      <div><span className="vy-eyebrow">DISCOVER · CONNECT · CREATE</span><h2 id="journey-title">Good ideas deserve<br/><em>good company.</em></h2></div>
      <div className="vy-journey-links">{features.map(({ title, note, href, icon: Icon }, index) => <Link href={href} key={title}><span className="vy-journey-index">0{index + 1}</span><Icon size={18}/><span><b>{title}</b><small>{note}</small></span><ArrowUpRight size={16}/></Link>)}</div>
    </section>
  </div>;
}

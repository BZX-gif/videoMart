import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clapperboard, Layers3, Radio, ShieldCheck, ShoppingBag, Video } from 'lucide-react';
import { DemoDialog } from '@/components/demo-dialog';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';

const features = [
  { title: 'Video Editing Services', note: 'Services coming soon', href: '/licensing', icon: Clapperboard },
  { title: 'Templates & Presets', note: 'Templates coming soon', href: '/shorts-pass', icon: Layers3 },
  { title: 'Creator Streaming', note: 'Live is in development', href: '/#live', icon: Radio, id: 'live' },
  { title: 'Digital Products', note: 'Browse original videos', href: '/explore', icon: ShoppingBag },
];

const highlights = [
  { icon: Video, title: 'Original creator videos', note: 'Made by independent creators' },
  { icon: ShieldCheck, title: 'Clear licensing', note: 'Terms shown with each listing' },
  { icon: Layers3, title: 'Reviewed listings', note: 'Approved before publication' },
  { icon: Radio, title: 'More ways to create', note: 'Services and live tools coming soon' },
];

export default async function Home() {
  const { listings, configured, failed } = await getApprovedListings();
  return <div className="vy-home vy-homepage">
    <section className="vy-hero" aria-labelledby="home-title">
      <Image src="/images/vydeora-home-creator.png" alt="Creator wearing headphones in front of a luminous V" fill priority sizes="100vw" className="vy-hero-image" />
      <div className="vy-hero-shade" aria-hidden="true" />
      <div className="vy-hero-content">
        <div className="vy-hero-copy">
          <span className="vy-eyebrow">CREATE&nbsp; · &nbsp;EDIT&nbsp; · &nbsp;STREAM&nbsp; · &nbsp;GROW</span>
          <h1 id="home-title">Create without<br /><em>limits.</em></h1>
          <p>Discover original creator-made videos with clear licensing. Editing services, premium templates, and live tools are on the way.</p>
          <div className="vy-hero-actions">
            <Link href="/explore" className="vy-button vy-button-primary">Explore Marketplace <ArrowRight size={17} /></Link>
            <DemoDialog />
          </div>
        </div>
        <div className="vy-feature-stack" aria-label="Explore VYDEORA features">
          {features.map(({ title, note, href, icon: Icon, id }) => <Link className="vy-feature-card" href={href} key={title} id={id}>
            <span className="vy-feature-icon"><Icon size={17} /></span>
            <span className="vy-feature-copy"><b>{title}</b><small>{note}</small></span>
            <ArrowUpRight size={15} className="vy-feature-arrow" />
          </Link>)}
        </div>
      </div>
      <div className="vy-proof-strip" aria-label="What you can expect from VYDEORA">
        {highlights.map(({ icon: Icon, title, note }) => <div className="vy-proof-item" key={title}>
          <span className="vy-proof-icon"><Icon size={18} /></span>
          <span><b>{title}</b><small>{note}</small></span>
        </div>)}
      </div>
    </section>

    <section className="vy-preview-stage" aria-label="Explore the VYDEORA marketplace and creator profiles">
      <article className="vy-preview-window">
        <div className="vy-preview-top"><Image src="/images/vydeora-logo.png" alt="VYDEORA" width={134} height={40} /><span className="vy-preview-search">⌕ &nbsp; Search creators...</span><span className="vy-preview-avatar">V</span></div>
        <div className="vy-preview-content"><span className="vy-preview-kicker">DISCOVER ORIGINAL WORK</span><h2>Find your next<br />favorite creator.</h2><div className="vy-preview-filters"><i>All videos</i><i>Gaming</i><i>Edits</i></div><Image className="vy-preview-art" src="/images/game-world.webp" alt="Cinematic gaming world" width={640} height={360} /></div>
      </article>
      <article className="vy-preview-window vy-preview-profile">
        <div className="vy-preview-top"><Image src="/images/vydeora-logo.png" alt="VYDEORA" width={134} height={40} /><span className="vy-preview-search">⌕ &nbsp; Search videos...</span><span className="vy-preview-avatar">V</span></div>
        <div className="vy-preview-content"><span className="vy-preview-kicker">CREATOR SPOTLIGHT</span><h2>Made with vision.<br />Shared with purpose.</h2><p>Original videos, with clear licensing and creator credit.</p><Image className="vy-preview-art" src="/images/creator-workflow.webp" alt="Creative video editing workspace" width={640} height={360} /></div>
      </article>
    </section>

    <section className="vy-market-section" aria-labelledby="market-title">
      <div className="vy-section-heading">
        <div><span className="vy-eyebrow">THE MARKETPLACE</span><h2 id="market-title">Made by creators.<br /><em>Ready for your next idea.</em></h2><p>Discover original creator-made videos and clear licensing, with every listing reviewed before it appears.</p></div>
        <Link href="/explore" className="vy-text-link">Explore marketplace <ArrowRight size={16} /></Link>
      </div>
      {listings.length ? <ListingGrid listings={listings.slice(0, 4)} /> : <div className="vy-market-empty">
        <span className="vy-empty-glyph"><Video size={22} /></span><div><span className="vy-eyebrow">{failed ? 'MARKETPLACE PAUSED' : configured ? 'THE FIRST DROP IS COMING' : 'CREATOR-MADE CONTENT'}</span><h3>{failed ? 'The marketplace is taking a moment.' : configured ? 'Every great story starts somewhere.' : 'A considered space for original work.'}</h3><p>{failed ? 'We could not load current listings. Please try again shortly.' : configured ? 'There are no approved listings yet. Apply to share your original work with the community.' : 'Marketplace listings appear here after the secure database connection is configured.'}</p></div><Link className="vy-button vy-button-ghost" href="/seller/apply">Share your work <ArrowUpRight size={15} /></Link>
      </div>}
      <div className="vy-section-foot"><span>Only approved listings are shown</span><Link href="/licensing">Understand licensing <ArrowUpRight size={14} /></Link></div>
    </section>

    <section className="vy-creator-section">
      <div className="vy-creator-picture"><Image src="/images/creator-workflow.webp" alt="A creative workspace with cinematic lighting" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
      <div className="vy-creator-copy"><span className="vy-eyebrow">FOR THE PEOPLE WHO MAKE</span><h2>Your work deserves<br />a bigger <em>stage.</em></h2><p>Build your creator profile, share original content and connect with people looking for their next story. Applications and listings are reviewed before publication.</p><Link href="/seller/apply" className="vy-button vy-button-primary">Get started <ArrowRight size={17} /></Link></div>
    </section>

    <section className="vy-journey" aria-labelledby="journey-title">
      <div><span className="vy-eyebrow">DISCOVER · CONNECT · CREATE</span><h2 id="journey-title">Good ideas deserve<br /><em>good company.</em></h2></div>
      <div className="vy-journey-links">{features.map(({ title, note, href, icon: Icon }, index) => <Link href={href} key={title}><span className="vy-journey-index">0{index + 1}</span><Icon size={18} /><span><b>{title}</b><small>{note}</small></span><ArrowUpRight size={16} /></Link>)}</div>
    </section>
  </div>;
}

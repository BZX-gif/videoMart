import Link from 'next/link';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';
import { ExploreControls } from '@/components/explore-controls';

type Props = { searchParams: Promise<{ q?: string; category?: string; platform?: string }> };

export default async function Explore({ searchParams }: Props) {
  const params = await searchParams;
  const { listings, configured, failed } = await getApprovedListings({ q: params.q, category: params.category, platform: params.platform });
  const status = !configured ? 'MARKETPLACE CONNECTION NOT CONFIGURED' : failed ? 'MARKETPLACE DATA TEMPORARILY UNAVAILABLE' : `${listings.length} APPROVED ${listings.length === 1 ? 'LISTING' : 'LISTINGS'}`;

  return <div className="vh-explore">
    <section className="vh-explore-hero">
      <div className="vh-explore-intro">
        <span className="vh-kicker"><Sparkles size={13} /> THE CREATOR EXCHANGE / EXPLORE</span>
        <h1>Find the frame.<br /><em>Make it yours.</em></h1>
        <p>Original gaming footage, shared by the people who made it. Find a moment, understand the terms, then create something new.</p>
        <a className="vh-explore-scroll" href="#browse">START WITH A SEARCH <ArrowDown size={14} /></a>
      </div>
      <div className="vh-explore-art" aria-hidden="true">
        <span className="vh-explore-art-kicker">V / FIELD NOTES / 01</span>
        <span className="vh-explore-art-mark">✳</span>
        <div className="vh-explore-art-caption"><b>YOUR NEXT<br />GREAT EDIT.</b><small>STARTS WITH A FRAME<br />THAT MOVES YOU.</small></div>
      </div>
    </section>

    <section className="vh-explore-browser" id="browse" aria-label="Browse marketplace">
      <div className="vh-explore-browser-head">
        <div><span className="vh-kicker">01 / THE LIBRARY</span><h2>Browse the exchange</h2></div>
        <span className="vh-explore-status"><i />{status}</span>
      </div>
      <ExploreControls query={params.q} selected={params.category} platform={params.platform} />
      {listings.length ? <ListingGrid listings={listings} /> : <div className="vh-explore-empty">
        <span className="vh-explore-empty-mark">{failed ? '…' : '✳'}</span>
        <div><span className="vh-kicker">{failed ? 'A MOMENTARY PAUSE' : configured ? 'NOTHING IN THIS FRAME' : 'THE FIRST DROP IS COMING'}</span>
          <h3>{failed ? 'The library is taking a breath.' : configured ? 'No matching listings yet.' : 'The exchange is getting ready.'}</h3>
          <p>{failed ? 'We couldn’t confirm the listing data. Try again in a little while.' : configured ? 'Try a different search or format, or be the first creator to share original work in this collection.' : 'Marketplace inventory will appear once the platform is connected and creator listings have been reviewed.'}</p>
          <div className="vh-explore-empty-actions">{(params.q || params.category || params.platform) && <Link href="/explore" className="vh-text-cta">Clear filters <ArrowRight size={15} /></Link>}<Link href="/seller/apply" className="vh-button vh-button-dark">Share your work <ArrowRight size={15} /></Link></div>
        </div>
      </div>}
    </section>
  </div>;
}

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Video } from 'lucide-react';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';

function MarketplaceHeading() {
  return <div className="vy-section-heading">
    <div><span className="vy-eyebrow">THE MARKETPLACE</span><h2 id="market-title">Made by creators.<br /><em>Ready for your next idea.</em></h2><p>Discover original creator-made videos and clear licensing, with every listing reviewed before it appears.</p></div>
    <Link href="/explore" className="vy-text-link">Explore marketplace <ArrowRight size={16} /></Link>
  </div>;
}

export function HomeMarketplaceFallback() {
  return <section className="vy-market-section" aria-labelledby="market-title" aria-busy="true">
    <MarketplaceHeading />
    <div className="vy-home-loading-grid" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => <div className="vy-home-loading-card" key={index}><span /><i /><i /></div>)}
    </div>
  </section>;
}

export async function HomeMarketplace() {
  const { listings, configured, failed } = await getApprovedListings();
  return <section className="vy-market-section" aria-labelledby="market-title">
    <MarketplaceHeading />
    {listings.length ? <ListingGrid listings={listings.slice(0, 4)} /> : <div className="vy-market-empty">
      <span className="vy-empty-glyph"><Video size={22} /></span><div><span className="vy-eyebrow">{failed ? 'MARKETPLACE PAUSED' : configured ? 'THE FIRST DROP IS COMING' : 'CREATOR-MADE CONTENT'}</span><h3>{failed ? 'The marketplace is taking a moment.' : configured ? 'Every great story starts somewhere.' : 'A considered space for original work.'}</h3><p>{failed ? 'We could not load current listings. Please try again shortly.' : configured ? 'There are no approved listings yet. Apply to share your original work with the community.' : 'Marketplace listings appear here after the secure database connection is configured.'}</p></div><Link className="vy-button vy-button-ghost" href="/seller/apply">Share your work <ArrowUpRight size={15} /></Link>
    </div>}
    <div className="vy-section-foot"><span>Only approved listings are shown</span><Link href="/licensing">Understand licensing <ArrowUpRight size={14} /></Link></div>
  </section>;
}

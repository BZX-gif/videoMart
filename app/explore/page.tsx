import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';
import { ExploreControls } from '@/components/explore-controls';

type Props = { searchParams: Promise<{ q?: string; category?: string; platform?: string }> };
export default async function Explore({ searchParams }: Props) {
  const params = await searchParams;
  const { listings, configured, failed } = await getApprovedListings({ q: params.q, category: params.category, platform: params.platform });
  return <div className="discover-page">
    <section className="discover-hero"><div className="discover-hero-copy"><span className="discover-kicker">THE VYDEORA MARKETPLACE / 01</span><h1>Something good<br />starts <em>here.</em></h1><p>Original gaming footage, made by creators. Find the moment that makes your next idea click.</p><span className="discover-scroll">FIND YOUR INSPIRATION <ArrowDownRight size={16} /></span></div><div className="discover-hero-art"><span>AN OPEN WORLD OF IDEAS</span><div className="discover-art-symbol">✳</div><div><small>FOR YOUR NEXT GREAT IDEA</small><strong>Look closer.<br /><em>Make more.</em></strong></div></div></section>
    <section className="discover-content"><div className="discover-bar"><div><span className="discover-kicker">THE COLLECTION</span><h2>Find your frame<span>.</span></h2></div><p>Explore the work. Get to know the terms. Make something new.</p></div><div className="discover-filters"><ExploreControls query={params.q} selected={params.category} platform={params.platform} /></div><div className="discover-results"><div className="discover-result-head"><span>{!configured ? 'MARKETPLACE CONNECTION NOT CONFIGURED' : failed ? 'MARKETPLACE DATA TEMPORARILY UNAVAILABLE' : `${listings.length} APPROVED ${listings.length === 1 ? 'LISTING' : 'LISTINGS'}`}</span><span>CURATED FOR CREATIVITY ✳</span></div>{listings.length ? <ListingGrid listings={listings} /> : <div className="discover-empty"><div className="discover-empty-icon"><Search size={29} strokeWidth={1.4}/></div><div><span className="discover-kicker">{failed ? 'A LITTLE PAUSE' : configured ? 'A FRESH START' : 'THE FIRST CHAPTER'}</span><h3>{failed ? 'We couldn’t load the marketplace.' : configured ? 'No matches this time.' : 'Good things are on their way.'}</h3><p>{failed ? 'Please try again shortly. The connection failed before listing data could be confirmed.' : configured ? 'Try another search or category. New listings appear once they’ve been reviewed.' : 'The marketplace is getting ready. Creator listings will appear here when the connection is configured.'}</p><Link href="/seller/apply">Share your work <ArrowUpRight size={16}/></Link></div></div>}</div></section>
  </div>;
}

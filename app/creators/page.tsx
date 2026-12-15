import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, UsersRound } from 'lucide-react';
import { getApprovedListings } from '@/lib/marketplace';
export default async function CreatorsPage(){
  const {listings,configured,failed}=await getApprovedListings();
  const creators=Array.from(new Map(listings.map(item=>[item.handle,item])).values());
  return <main className="vy-creators-directory">
    <section className="vy-creators-head"><span className="vy-eyebrow">THE PEOPLE BEHIND THE WORK</span><h1>Meet the <em>creators.</em></h1><p>Explore the independent creators whose approved videos are available in the VYDEORA exchange.</p><div className="vy-directory-count"><UsersRound size={16}/>{creators.length ? `${creators.length} creator${creators.length===1?'':'s'} represented by current listings` : 'Creator profiles appear with approved listings'}</div></section>
    {creators.length ? <section className="vy-creator-directory-grid" aria-label="Creators">{creators.map(creator=><Link className="vy-directory-card" href={`/creators/${encodeURIComponent(creator.handle)}`} key={creator.handle}>
      <div className="vy-directory-art">{creator.thumbnail?<Image src={creator.thumbnail} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized/>:<span>{creator.handle.slice(0,1).toUpperCase()}</span>}<i>VYDEORA / CREATOR</i></div>
      <div className="vy-directory-card-copy"><span>INDEPENDENT CREATOR</span><h2>@{creator.handle}</h2><p>Browse approved original videos and licensing information.</p><b>View storefront <ArrowUpRight size={14}/></b></div>
    </Link>)}</section> : <div className="vy-directory-empty"><span className="vy-empty-glyph"><UsersRound size={21}/></span><div><h2>{failed?'Creator profiles are temporarily unavailable.':configured?'The first creator profiles are on the way.':'Creator profiles will appear here.'}</h2><p>{failed?'Please try again shortly.':configured?'Creator profiles become discoverable when they have an approved listing in the marketplace.':'Connect the marketplace database to show approved creator listings.'}</p><Link href="/seller/apply" className="vy-text-link">Apply to become a creator <ArrowUpRight size={14}/></Link></div></div>}
  </main>;
}

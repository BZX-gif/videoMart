import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ListingGrid } from '@/components/listing-grid';
import { LocalFollowButton } from '@/components/local-follow-button';
import type { ListingCardData } from '@/lib/marketplace';
export default async function CreatorPage({params}:{params:Promise<{handle:string}>}){
  const {handle}=await params;
  const supabase=await createClient();
  if(!supabase)return notFound();
  const {data:profile}=await supabase.from('seller_profiles').select('*').eq('handle',handle).eq('application_status','approved').maybeSingle();
  if(!profile)return notFound();
  const {data}=await supabase.from('marketplace_listing_cards').select('id,slug,title,category_id,duration_seconds,resolution,price_minor,currency,handle,thumbnail_url,licence_kind,licence_price_minor').eq('handle',handle).order('title').limit(60);
  const mine:ListingCardData[]=(data||[]).map((row:any)=>({id:row.id,slug:row.slug,title:row.title,category_id:row.category_id,duration_seconds:row.duration_seconds,resolution:row.resolution,price_minor:row.price_minor,currency:row.currency,handle:row.handle,thumbnail:row.thumbnail_url,licence:row.licence_kind,licence_price_minor:row.licence_price_minor}));
  const bio=profile.bio||'Independent creator sharing original gaming content.';
  return <div className="profile-reference">
    <div className={`profile-banner profile-banner-${profile.storefront_theme==='tuhate'?'tuhate':'crownreign'}`}><span>VYDEORA / CREATOR STOREFRONT · {profile.storefront_theme==='tuhate'?'TUHATE FF':'CrownReign'}</span><b>V</b></div>
    <div className="profile-identity"><div className="profile-avatar" aria-hidden="true">{profile.avatar_url?<Image src={profile.avatar_url} alt="" fill unoptimized sizes="106px" style={{objectFit:'cover',borderRadius:'50%'}}/>:profile.handle.slice(0,1).toUpperCase()}</div><div><h1>@{profile.handle}</h1><p>{bio}</p><span>Independent marketplace creator</span></div><LocalFollowButton handle={profile.handle}/></div>
    <nav className="profile-tabs" aria-label="Creator storefront"><a className="profile-tab-active" href="#creator-products">Videos</a><a href="#profile-about">About</a></nav>
    <section id="creator-products" className="profile-content"><h2>Creator listings</h2>{mine.length?<ListingGrid listings={mine}/>:<div className="empty-state"><h3>No approved content listed yet.</h3><p>We only display content after review. Check back as the creator&apos;s collection grows.</p><Link href="/explore" className="text-link">Browse all content <ArrowUpRight size={14}/></Link></div>}</section>
    <section id="profile-about" className="profile-about"><h2>About @{profile.handle}</h2><p>{bio}</p></section>
  </div>;
}

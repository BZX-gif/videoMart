import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
const migration=readFileSync(new URL('../supabase/migrations/20261215150000_creator_storefront_cart.sql',import.meta.url),'utf8');
const header=readFileSync(new URL('../components/header.tsx',import.meta.url),'utf8');
const home=readFileSync(new URL('../app/page.tsx',import.meta.url),'utf8');
describe('VYDEORA storefront and cart rollout contract',()=>{
  it('restricts creator avatar objects to an approved seller and their own storage folder',()=>{
    expect(migration).toContain("values('creator-avatars','creator-avatars',true,4194304,array['image/jpeg','image/png','image/webp'])");
    expect(migration).toContain("(storage.foldername(name))[1]=auth.uid()::text");
    expect(migration).toContain("s.application_status='approved'");
    expect(migration).toContain('guard_verified_creator_media');
  });
  it('keeps storefront themes to the two requested choices and scopes cart data to its buyer',()=>{
    expect(migration).toContain("check (storefront_theme in ('crownreign','tuhate'))");
    expect(migration).toContain('buyer_id=auth.uid()');
    expect(migration).toContain('create_cart_manual_orders');
    expect(migration).toContain('public.create_manual_order(item.listing_id,item.licence_id)');
  });
  it('removes the mandatory listing thumbnail while preserving the human review gates',()=>{
    expect(migration).toContain('create or replace function public.submit_listing');
    expect(migration).toContain('authorized preview required');
    expect(migration).toContain('rights declarations and requested evidence required');
    expect(migration).not.toContain("raise exception 'thumbnail required'");
    expect(migration).toContain("kind='preview'");
  });
  it('streams the homepage shell while marketplace data is loading',()=>{
    expect(home).toContain('<Suspense fallback={<HomeMarketplaceFallback/>}><HomeMarketplace/></Suspense>');
    expect(home).not.toContain('await getApprovedListings');
    expect(home).toContain('vydeora-home-creator.webp');
  });
  it('uses Home navigation without advertising unverified homepage metrics',()=>{
    expect(header).toContain("label: 'Home'");
    expect(header).toContain('aria-expanded={exploreOpen}');
    expect(header).toContain('onClick={() => setExploreOpen(false)}');
    expect(header).not.toContain("label: 'Live'");
    expect(home).toContain('Creator Streaming');
    expect(home).toContain('Live is in development');
    expect(home).not.toContain('2M+');
    expect(home).not.toContain('4.8/5');
    expect(home).not.toContain('10M+');
  });
});

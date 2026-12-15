'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
import { Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { categories as defaults, platformCategories } from '@/lib/categories';
export function ExploreControls({query,selected,platform,sort}:{query?:string;selected?:string;platform?:string;sort?:string}){
  const [items,setItems]=useState<{slug:string;name:string}[]>([...defaults]);
  useEffect(()=>{try{const sb=createClient();sb.from('categories').select('slug,name').eq('active',true).order('name').then(({data})=>{if(data?.length)setItems(data);});}catch{}},[]);
  const exploreUrl=(overrides:{category?:string;platform?:string;clearCategory?:boolean;clearPlatform?:boolean}={})=>{
    const params=new URLSearchParams();
    const nextPlatform=overrides.clearPlatform?undefined:overrides.platform??platform;
    const nextCategory=overrides.clearCategory?undefined:overrides.category??selected;
    if(nextPlatform)params.set('platform',nextPlatform);
    if(nextCategory)params.set('category',nextCategory);
    if(query)params.set('q',query);
    if(sort)params.set('sort',sort);
    const suffix=params.toString();
    return `/explore${suffix?`?${suffix}`:''}`;
  };
  return <>
    <div className="platform-nav" aria-label="Content source"><Link href={exploreUrl({clearPlatform:true,clearCategory:true})} className={!platform?'active':''}>All content</Link><Link href={exploreUrl({platform:'youtube',clearCategory:true})} className={platform==='youtube'?'active':''}>YouTube</Link><Link href={exploreUrl({platform:'instagram',clearCategory:true})} className={platform==='instagram'?'active':''}>Instagram</Link></div>
    <form className="explore-toolbar" action="/explore">
      {platform&&<input type="hidden" name="platform" value={platform}/>}
      <label className="searchbox"><Search size={17}/><input name="q" type="search" defaultValue={query} placeholder="Search creator videos…" aria-label="Search listings"/></label>
      <select name="category" className="filter-select" defaultValue={selected||''} aria-label="Filter by category"><option value="">All categories</option>{items.map(cat=><option key={cat.slug} value={cat.slug}>{cat.name}</option>)}</select>
      <select name="sort" className="filter-select vy-sort-select" defaultValue={sort||'title'} aria-label="Sort listings"><option value="title">Sort: A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>
      <button className="button" type="submit">Search</button>
    </form>
    <div className="category-row" aria-label="Browse categories"><Link className={`chip ${!selected?'active':''}`} href={exploreUrl({clearCategory:true})}>All categories</Link>{(platform==='youtube'||platform==='instagram'?platformCategories[platform]:items).map(cat=><Link className={`chip ${selected===cat.slug?'active':''}`} href={exploreUrl({category:cat.slug})} key={cat.slug}>{cat.name}</Link>)}</div>
  </>;
}

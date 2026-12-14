'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
import { Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { categories as defaults } from '@/lib/categories';
export function ExploreControls({query,selected}:{query?:string;selected?:string}){const [items,setItems]=useState<{slug:string;name:string}[]>([...defaults]);useEffect(()=>{try{const sb=createClient();sb.from('categories').select('slug,name').eq('active',true).order('name').then(({data})=>{if(data?.length)setItems(data);});}catch{}},[]);return <><form className="explore-toolbar" action="/explore"><label className="searchbox"><Search size={17}/><input name="q" type="search" defaultValue={query} placeholder="Search original content…" aria-label="Search listings"/></label><select name="category" className="filter-select" defaultValue={selected||''} aria-label="Filter by category"><option value="">All categories</option>{items.map(cat=><option key={cat.slug} value={cat.slug}>{cat.name}</option>)}</select><button className="button" type="submit">Search</button></form><div className="category-row">{items.map(cat=><Link className={`chip ${selected===cat.slug?'active':''}`} href={`/explore?category=${cat.slug}`} key={cat.slug}>{cat.name}</Link>)}</div></>}

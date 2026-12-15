'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { categories as defaults, platformCategories } from '@/lib/categories';

export function ExploreControls({ query, selected, platform }: { query?: string; selected?: string; platform?: string }) {
  const [items, setItems] = useState<{ slug: string; name: string }[]>([...defaults]);
  const [selectedCategory, setSelectedCategory] = useState(selected || '');
  useEffect(() => {
    try {
      const sb = createClient();
      sb.from('categories').select('slug,name').eq('active', true).order('name').then(({ data, error }) => {
        if (!error && data?.length) setItems(current => [...new Map([...current, ...data].map(category => [category.slug, category])).values()]);
      });
    } catch { /* Keep the built-in category list available without Supabase. */ }
  }, []);
  const categoriesForView = platform === 'youtube' || platform === 'instagram' ? platformCategories[platform] : items;

  return <div className="vh-explore-controls">
    <nav className="vh-explore-platforms" aria-label="Filter by platform">
      <Link href="/explore" aria-current={!platform ? 'page' : undefined} className={!platform ? 'active' : ''}>Everything</Link>
      <Link href="/explore?platform=youtube" aria-current={platform === 'youtube' ? 'page' : undefined} className={platform === 'youtube' ? 'active' : ''}>YouTube</Link>
      <Link href="/explore?platform=instagram" aria-current={platform === 'instagram' ? 'page' : undefined} className={platform === 'instagram' ? 'active' : ''}>Instagram</Link>
    </nav>
    <form className="vh-explore-toolbar" action="/explore" method="get">
      {platform && <input type="hidden" name="platform" value={platform} />}
      <label className="vh-explore-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Search listings</span><input name="q" type="search" defaultValue={query} placeholder="Search original content…" /></label>
      <label className="vh-explore-select-wrap"><span className="sr-only">Filter by category</span><select key={selected || 'all'} name="category" value={selectedCategory} onChange={event => setSelectedCategory(event.target.value)}><option value="">All categories</option>{categoriesForView.map(cat => <option key={cat.slug} value={cat.slug}>{cat.name}</option>)}</select></label>
      <button className="vh-button vh-button-dark" type="submit">Search <Search size={15} /></button>
      {(query || selected || platform) && <Link href="/explore" className="vh-explore-clear" aria-label="Clear all filters"><X size={16} /> Clear</Link>}
    </form>
    <div className="vh-explore-categories" aria-label="Browse categories">{categoriesForView.map(cat => <Link className={`vh-explore-chip${selected === cat.slug ? ' active' : ''}`} aria-current={selected === cat.slug ? 'page' : undefined} href={`/explore?category=${encodeURIComponent(cat.slug)}${platform ? `&platform=${encodeURIComponent(platform)}` : ''}`} key={cat.slug}>{cat.name}</Link>)}</div>
  </div>;
}

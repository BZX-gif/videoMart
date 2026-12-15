import { platformCategories } from '@/lib/categories';
import { createClient } from '@/lib/supabase/server';
export type ListingCardData={id:string;slug:string;title:string;category_id:string;duration_seconds:number|null;resolution:string|null;price_minor:number;currency:string;handle:string;thumbnail:string|null;licence:string;licence_price_minor:number};
export async function getApprovedListings(filters:{q?:string;category?:string;platform?:string;sort?:string}={}){
  const sb=await createClient();
  if(!sb)return {listings:[] as ListingCardData[],configured:false,failed:false};
  let query=sb.from('marketplace_listing_cards').select('id,slug,title,category_id,duration_seconds,resolution,price_minor,currency,handle,thumbnail_url,licence_kind,licence_price_minor,category_slug').order('title').limit(60);
  if(filters.q){const needle=filters.q.replace(/[%_,()]/g,' ').trim();if(needle)query=query.ilike('title',`%${needle}%`);}
  if(filters.category)query=query.eq('category_slug',filters.category);
  else if(filters.platform==='youtube'||filters.platform==='instagram')query=query.in('category_slug',platformCategories[filters.platform].map(x=>x.slug));
  let deadline:ReturnType<typeof setTimeout>;
  const result=await Promise.race([
    query.then(value=>({value,timedOut:false as const})),
    new Promise<{value:null;timedOut:true}>(resolve=>{deadline=setTimeout(()=>resolve({value:null,timedOut:true}),1800);}),
  ]);
  clearTimeout(deadline!);
  if(result.timedOut||!result.value||result.value.error)return {listings:[] as ListingCardData[],configured:true,failed:true};
  const {data}=result.value;
  const listings:ListingCardData[]=(data||[]).map((row:any)=>({id:row.id,slug:row.slug,title:row.title,category_id:row.category_id,duration_seconds:row.duration_seconds,resolution:row.resolution,price_minor:row.price_minor,currency:row.currency,handle:row.handle,thumbnail:row.thumbnail_url,licence:row.licence_kind,licence_price_minor:row.licence_price_minor}));
  if(filters.sort==='price-low')listings.sort((a,b)=>a.licence_price_minor-b.licence_price_minor||a.title.localeCompare(b.title));
  else if(filters.sort==='price-high')listings.sort((a,b)=>b.licence_price_minor-a.licence_price_minor||a.title.localeCompare(b.title));
  else listings.sort((a,b)=>a.title.localeCompare(b.title));
  return {listings,configured:true,failed:false};
}

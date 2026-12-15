'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function AddToCartButton({listingId,licenceId}:{listingId:string;licenceId:string}){
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const router=useRouter();
  async function add(){setBusy(true);setMessage('');try{const sb=createClient();const {data:{user}}=await sb.auth.getUser();if(!user){router.push('/login?next=/explore');return;}const {error}=await sb.from('buyer_cart_items').upsert({buyer_id:user.id,listing_id:listingId,licence_id:licenceId},{onConflict:'buyer_id,listing_id',ignoreDuplicates:true});if(error)throw error;setMessage('Added to your cart.');router.refresh();}catch{setMessage('Cart is temporarily unavailable; the marketplace database update may still be pending. No purchase was made.');}finally{setBusy(false)}}
  return <div><button className="button button-outline" type="button" disabled={busy} onClick={add}><ShoppingBag size={15}/>{busy?'Adding…':'Add to cart'}</button>{message&&<p className="form-note" role="status">{message}</p>}</div>;
}

export function CartItemRemove({id}:{id:string}){const [busy,setBusy]=useState(false);const router=useRouter();async function remove(){setBusy(true);const {error}=await createClient().from('buyer_cart_items').delete().eq('id',id);setBusy(false);if(error)alert(error.message);else router.refresh()}return <button type="button" className="button button-outline" disabled={busy} onClick={remove} aria-label="Remove from cart"><Trash2 size={14}/>{busy?'Removing…':'Remove'}</button>}

export function CartCheckoutButton({itemIds}:{itemIds:string[]}){const [busy,setBusy]=useState(false);const [error,setError]=useState('');const router=useRouter();async function checkout(){setBusy(true);setError('');try{const sb=createClient();const {data:{user}}=await sb.auth.getUser();if(!user){router.push('/login?next=/cart');return;}const {data,error:rpcError}=await sb.rpc('create_cart_manual_orders',{p_cart_item_ids:itemIds});if(rpcError)throw rpcError;if(typeof data!=='string')throw new Error('Combined checkout could not be prepared.');router.push(`/checkout?group=${encodeURIComponent(data)}`)}catch(e){setError(e instanceof Error?e.message:'Unable to prepare combined checkout.');setBusy(false)}}return <div><button className="button" disabled={busy||itemIds.length===0||itemIds.length>20} onClick={checkout}>{busy?'Preparing…':`Continue to combined checkout · ${itemIds.length} video${itemIds.length===1?'':'s'}`}</button>{itemIds.length>20&&<p className="form-error" role="status">Combined checkout supports up to 20 videos at a time. Remove items to continue.</p>}{error&&<p className="form-error" role="alert">{error}</p>}</div>}

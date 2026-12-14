import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
export default async function DashboardRouter(){const sb=await createClient();if(!sb)redirect('/login');const {data:{user}}=await sb.auth.getUser();if(!user)redirect('/login');const {data:account}=await sb.from('users').select('role').eq('id',user.id).maybeSingle();redirect(account?.role==='admin'?'/admin':account?.role==='seller'?'/seller':'/buyer');}

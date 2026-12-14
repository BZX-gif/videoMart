import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ApplicationForm } from '@/components/application-form';

export default async function Apply(){
 const sb=await createClient();
 if(!sb)return <section className="page-wrap"><div className="notice">Marketplace database is not configured.</div></section>;
 const {data:{user}}=await sb.auth.getUser();
 if(!user)redirect('/login?next=/seller/apply');
 const [{data:profile},{data:application}]=await Promise.all([sb.from('seller_profiles').select('application_status').eq('user_id',user.id).maybeSingle(),sb.from('seller_applications').select('submitted_at').eq('user_id',user.id).maybeSingle()]);
 const status=profile?.application_status;
 return <section className="form-layout"><div className="kicker">Creator verification</div><h1>Make it official.</h1><p>Tell us about your work. Every application is personally reviewed before you can create a listing. Your mobile number is private to you and the review team.</p>{status==='approved'||status==='suspended'||(status==='pending'&&application)?<div className="notice">Application status: <strong>{status}</strong>. {status==='pending'?'We’ll review your application before you can list content.':'Contact support if you have questions.'} <Link className="text-link" href="/dashboard">Go to workspace ↗</Link></div>:<><ApplicationForm/>{status==='rejected'&&<p>You can submit a revised application for review.</p>}</>}</section>;
}

import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { brandName } from '@/lib/brand';
export const metadata={title:'Sign in'};
export default function Login(){return <section className="form-layout"><div className="kicker">YOUR CREATIVE SPACE</div><h1>Welcome back.</h1><p>Sign in to continue making more with your {brandName} account.</p><Suspense fallback={<div className="form-note">Loading…</div>}><AuthForm mode="login"/></Suspense></section>}

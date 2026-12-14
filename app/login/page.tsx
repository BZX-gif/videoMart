import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { brandName } from '@/lib/brand';
export const metadata={title:'Sign in'};
export default function Login(){return <section className="form-layout"><div className="kicker">Welcome back</div><h1>Sign in.</h1><p>Continue your creator journey with your {brandName} account.</p><Suspense fallback={<div className="form-note">Loading…</div>}><AuthForm mode="login"/></Suspense></section>}

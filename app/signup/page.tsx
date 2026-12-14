import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
export const metadata={title:'Create your account'};
export default function Signup(){return <section className="form-layout"><div className="kicker">Start with the right role</div><h1>Create your account.</h1><p>Separate buyer and creator journeys. Seller listings go through ownership review before appearing publicly.</p><Suspense fallback={<div className="form-note">Loading…</div>}><AuthForm mode="signup"/></Suspense></section>}

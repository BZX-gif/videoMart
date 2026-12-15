import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
export const metadata={title:'Create your account'};
export default function Signup(){return <section className="form-layout"><div className="kicker">YOUR NEXT CHAPTER STARTS HERE</div><h1>Make yourself at home.</h1><p>Create your account to discover original work and connect with creators. Creator listings are reviewed before they appear publicly.</p><Suspense fallback={<div className="form-note">Loading…</div>}><AuthForm mode="signup"/></Suspense></section>}

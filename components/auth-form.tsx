'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { authCallbackUrl, safeLocalPath } from '@/lib/auth-redirect';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const params = useSearchParams();
  const role = params.get('role') === 'seller' ? 'seller' : 'buyer';
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() => {
    if (params.get('confirmed') === '1') return 'Email confirmed. Sign in to continue.';
    if (params.get('loggedout') === '1') return 'You have been signed out.';
    if (params.get('reset') === '1') return 'Password updated. Sign in with your new password.';
    if (params.get('error') === 'confirmation') return 'That confirmation link is invalid or expired. Request a new link and try again.';
    if (params.get('error') === 'signout') return 'We could not end the session. Try again, then close any other open VYDEORA tabs.';
    return '';
  });
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const supabase = createClient();
      const email = String(form.get('email') || '').trim();
      const password = String(form.get('password') || '');
      if (mode === 'signup') {
        const displayName = String(form.get('display_name') || '').trim();
        const handle = String(form.get('handle') || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        const emailRedirectTo = authCallbackUrl('/login?confirmed=1', process.env.NEXT_PUBLIC_SITE_URL, location.origin);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName, handle, role }, emailRedirectTo },
        });
        if (error) throw error;
        setNotice(data.session ? 'Account created and signed in.' : 'Account created. Check your email to confirm before signing in.');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: profile, error: profileError } = await supabase.from('users').select('role').eq('id', data.user.id).maybeSingle();
        if (profileError) throw profileError;
        const defaultPath = profile?.role === 'admin' ? '/admin' : profile?.role === 'seller' ? '/seller' : '/buyer';
        window.location.assign(safeLocalPath(params.get('next'), defaultPath));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form action={submit}>
      <div className="form-note">
        {mode === 'signup'
          ? `Creating a ${role} account. ${role === 'seller' ? 'Seller accounts start in review; listings require approval.' : 'Explore and submit licensing inquiries.'}`
          : 'Sign in to continue. Email confirmation may be required.'}
      </div>
      {mode === 'signup' && <>
        <label className="field"><span>Your name</span><input name="display_name" required minLength={2} maxLength={80} autoComplete="name" /></label>
        {role === 'seller' && <label className="field"><span>Creator handle</span><input name="handle" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_-]+" placeholder="yourname" /></label>}
      </>}
      <label className="field"><span>Email address</span><input name="email" type="email" required autoComplete="email" /></label>
      <label className="field"><span>Password</span><input name="password" type="password" required minLength={mode === 'signup' ? 8 : 1} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-note" role="status">{notice}</p>}
      <button className="button" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <p>{mode === 'login'
        ? <>New here? <Link className="form-link" href={`/signup?role=${role}`}>Create an account</Link> · <Link className="form-link" href="/forgot-password">Forgot password?</Link></>
        : <>Already have an account? <Link className="form-link" href="/login">Sign in</Link></>}</p>
    </form>
  );
}

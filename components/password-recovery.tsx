'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { authCallbackUrl } from '@/lib/auth-redirect';

export function RequestPasswordReset() {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const supabase = createClient();
      const email = String(form.get('email') || '').trim();
      const redirectTo = authCallbackUrl('/reset-password', process.env.NEXT_PUBLIC_SITE_URL, location.origin);
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (requestError) throw requestError;
      setNotice('If an account matches that address, a password reset link will arrive by email.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to request a reset link. Try again later.');
    } finally {
      setBusy(false);
    }
  }

  return <form action={submit}>
    <label className="field"><span>Email address</span><input name="email" type="email" required autoComplete="email" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-note" role="status">{notice}</p>}
    <button className="button" disabled={busy}>{busy ? 'Please wait…' : 'Send reset link'}</button>
  </form>;
}

export function SetNewPassword() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setError('');
    const password = String(form.get('password') || '');
    const confirmation = String(form.get('confirmation') || '');
    if (password !== confirmation) {
      setError('The passwords do not match.');
      setBusy(false);
      return;
    }
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      router.replace('/login?reset=1');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update the password. Request a new reset link and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <form action={submit}>
    <label className="field"><span>New password</span><input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
    <label className="field"><span>Confirm password</span><input name="confirmation" type="password" required minLength={8} autoComplete="new-password" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button" disabled={busy}>{busy ? 'Please wait…' : 'Update password'}</button>
  </form>;
}

import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { SetNewPassword } from '@/components/password-recovery';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error: queryError }, supabase] = await Promise.all([searchParams, createClient()]);
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  return <section className="form-layout">
    <div className="kicker">Account recovery</div>
    <h1>Choose a new password.</h1>
    {user
      ? <SetNewPassword />
      : <><p>{queryError === 'expired' ? 'That reset link is invalid or expired. Request a fresh one to continue.' : 'A valid reset session is required. Request a reset link to continue.'}</p><Link className="button" href="/forgot-password">Request a new link</Link></>}
  </section>;
}

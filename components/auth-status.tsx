'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AuthStatus({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    let alive = true;
    try {
      const supabase = createClient();
      supabase.auth.getSession().then(({ data }) => {
        if (alive) {
          setSignedIn(Boolean(data.session));
          setReady(true);
        }
      }).catch(() => { if (alive) setReady(true); });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (alive) {
          setSignedIn(Boolean(session));
          setReady(true);
        }
      });
      return () => {
        alive = false;
        subscription.unsubscribe();
      };
    } catch {
      return () => { alive = false; };
    }
  }, []);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError('');
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      setSignedIn(false);
      onNavigate?.();
      router.replace('/login?loggedout=1');
      router.refresh();
    } catch {
      setSigningOut(false);
      setSignOutError('Sign out failed. Please try again.');
    }
  }

  if (!ready || !signedIn) return <Link href="/login" className="signin" onClick={onNavigate}>Sign in</Link>;
  return <span className="account-action-wrap">
    <button type="button" className="account-action" onClick={signOut} disabled={signingOut} aria-label={signingOut ? 'Signing out' : 'Sign out'}>
      {signingOut ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <LogOut size={15} aria-hidden="true" />}
      <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
    </button>
    {signOutError && <span className="account-action-error" role="status">{signOutError}</span>}
  </span>;
}

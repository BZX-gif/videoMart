'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AuthStatus({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(true);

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
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSignedIn(false);
      onNavigate?.();
      router.replace('/login?loggedout=1');
      router.refresh();
    } catch {
      router.replace('/login?error=signout');
    }
  }

  if (!ready) return <Link href="/login" className="signin" onClick={onNavigate}>Sign in</Link>;
  if (!signedIn) return <Link href="/login" className="signin" onClick={onNavigate}>Sign in</Link>;
  return <button type="button" className="signin" onClick={signOut}>Sign out</button>;
}

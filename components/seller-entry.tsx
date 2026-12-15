'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

 type EntryState = 'loading' | 'guest' | 'incomplete' | 'pending' | 'approved' | 'rejected' | 'suspended';

export function SellerEntry({ onNavigate }: { onNavigate?: () => void }) {
  const [state, setState] = useState<EntryState>('loading');

  const refreshState = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setState('guest');
        return;
      }
      const [{ data: account }, { data: profile }, { data: application }] = await Promise.all([
        supabase.from('users').select('role').eq('id', user.id).maybeSingle(),
        supabase.from('seller_profiles').select('application_status').eq('user_id', user.id).maybeSingle(),
        supabase.from('seller_applications').select('user_id').eq('user_id', user.id).maybeSingle(),
      ]);
      if (profile?.application_status === 'approved') setState('approved');
      else if (profile?.application_status === 'suspended') setState('suspended');
      else if (profile?.application_status === 'rejected') setState('rejected');
      else if (application) setState('pending');
      else if (account?.role === 'seller') setState('incomplete');
      else setState('guest');
    } catch {
      setState('guest');
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => { void refreshState(); }, 0);
    const supabase = (() => { try { return createClient(); } catch { return null; } })();
    const subscription = supabase?.auth.onAuthStateChange(() => { window.setTimeout(() => { void refreshState(); }, 0); }).data.subscription;
    window.addEventListener('seller-application-submitted', refreshState);
    return () => {
      window.clearTimeout(initialLoad);
      subscription?.unsubscribe();
      window.removeEventListener('seller-application-submitted', refreshState);
    };
  }, [refreshState]);

  const approved = state === 'approved';
  const label = state === 'loading' ? 'Seller access' : state === 'approved' ? 'Seller studio' : state === 'pending' ? 'Application pending' : state === 'rejected' ? 'Revise application' : state === 'suspended' ? 'Seller account' : state === 'incomplete' ? 'Complete application' : 'Become a seller';
  return <Link href={approved ? '/seller' : '/seller/apply'} className="button button-small seller-entry" onClick={onNavigate} aria-label={label}>
    <span>{label}</span><ArrowUpRight size={15} aria-hidden="true" />
  </Link>;
}

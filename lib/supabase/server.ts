import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const timeoutFetch:typeof fetch=async(input,init)=>{
    const deadline=AbortSignal.timeout(4000);
    const signal=init?.signal?AbortSignal.any([init.signal,deadline]):deadline;
    return fetch(input,{...init,signal});
  };
  return createServerClient(url, key, {
    global:{fetch:timeoutFetch},
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet: {name:string;value:string;options:CookieOptions}[]) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
      },
    },
  });
}

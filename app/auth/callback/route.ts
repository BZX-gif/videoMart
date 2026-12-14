import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { safeLocalPath } from '@/lib/auth-redirect';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const destination = new URL(safeLocalPath(request.nextUrl.searchParams.get('next'), '/buyer'), request.url);
  const recovering = destination.pathname === '/reset-password';
  if (!code) {
    destination.pathname = recovering ? '/reset-password' : '/login';
    destination.search = recovering ? '?error=expired' : '?error=confirmation';
    return NextResponse.redirect(destination);
  }

  const supabase = await createClient();
  if (!supabase) {
    destination.pathname = recovering ? '/reset-password' : '/login';
    destination.search = recovering ? '?error=expired' : '?error=confirmation';
    return NextResponse.redirect(destination);
  }
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.pathname = recovering ? '/reset-password' : '/login';
    destination.search = recovering ? '?error=expired' : '?error=confirmation';
    return NextResponse.redirect(destination);
  }
  return NextResponse.redirect(destination);
}

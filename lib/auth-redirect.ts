const AUTH_ORIGIN = 'https://auth.vydeora.invalid';

export function safeLocalPath(value: string | null | undefined, fallback = '/buyer') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  try {
    const target = new URL(value, AUTH_ORIGIN);
    if (target.origin !== AUTH_ORIGIN) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}

export function authCallbackUrl(next: string, siteUrl: string | undefined, currentOrigin: string) {
  const base = siteUrl?.trim() || currentOrigin;
  const origin = new URL(base);
  if (origin.protocol !== 'https:' && origin.protocol !== 'http:') {
    throw new Error('The authentication site URL must use HTTP or HTTPS.');
  }
  const callback = new URL('/auth/callback', origin.origin);
  callback.searchParams.set('next', safeLocalPath(next, '/login'));
  return callback.toString();
}

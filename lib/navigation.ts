/** Route matching for primary navigation. Root is deliberately exact-match only. */
export function isActivePath(pathname: string | null, paths: readonly string[]): boolean {
  if (!pathname) return false;
  return paths.some((path) => path === '/'
    ? pathname === '/'
    : pathname === path || pathname.startsWith(`${path}/`));
}

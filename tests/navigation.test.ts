import { describe, expect, it } from 'vitest';
import { isActivePath } from '../lib/navigation';

describe('primary navigation active route matching', () => {
  it('marks Home active only at the root route', () => {
    expect(isActivePath('/', ['/'])).toBe(true);
    expect(isActivePath('/explore', ['/'])).toBe(false);
    expect(isActivePath('/dashboard', ['/'])).toBe(false);
  });

  it('keeps a section active on its nested routes', () => {
    expect(isActivePath('/explore', ['/explore'])).toBe(true);
    expect(isActivePath('/explore/action', ['/explore'])).toBe(true);
  });

  it('does not match similarly prefixed but unrelated routes', () => {
    expect(isActivePath('/explore-more', ['/explore'])).toBe(false);
  });

  it('supports multiple routes for a navigation section', () => {
    expect(isActivePath('/seller/edit/123', ['/dashboard', '/seller'])).toBe(true);
    expect(isActivePath('/login', ['/dashboard', '/seller'])).toBe(false);
  });

  it('does not mark a route active when pathname is unavailable', () => {
    expect(isActivePath(null, ['/'])).toBe(false);
  });
});

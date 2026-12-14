import { describe, expect, it } from 'vitest';
import { authCallbackUrl, safeLocalPath } from '../lib/auth-redirect';

describe('authentication redirect safety', () => {
  it('keeps only same-site relative destinations', () => {
    expect(safeLocalPath('/seller?tab=listings')).toBe('/seller?tab=listings');
    expect(safeLocalPath('https://attacker.example')).toBe('/buyer');
    expect(safeLocalPath('//attacker.example')).toBe('/buyer');
    expect(safeLocalPath('/\\\\attacker.example')).toBe('/buyer');
    expect(safeLocalPath(null, '/login')).toBe('/login');
  });

  it('sends signup and recovery through the same callback route on the configured site origin', () => {
    expect(authCallbackUrl('/reset-password', 'https://market.example', 'http://localhost:3000'))
      .toBe('https://market.example/auth/callback?next=%2Freset-password');
    expect(authCallbackUrl('/login?confirmed=1', undefined, 'http://localhost:3000'))
      .toBe('http://localhost:3000/auth/callback?next=%2Flogin%3Fconfirmed%3D1');
  });

  it('rejects non-web configured origins', () => {
    expect(() => authCallbackUrl('/login', 'javascript:alert(1)', 'http://localhost:3000')).toThrow();
  });
});

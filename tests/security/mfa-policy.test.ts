import { describe, expect, it } from 'vitest';
import { requiresMfaEnrollment } from '@/lib/auth/mfa';

describe('MFA enrollment policy', () => {
  it('does not enforce in development', () => {
    expect(
      requiresMfaEnrollment({
        role: 'ADMIN',
        twoFactorEnabled: false,
        pathname: '/dashboard/users',
        nodeEnv: 'development',
      }),
    ).toBe(false);
  });

  it('requires enrollment for ADMIN and SUPER_ADMIN in production', () => {
    for (const role of ['ADMIN', 'SUPER_ADMIN'] as const) {
      expect(
        requiresMfaEnrollment({
          role,
          twoFactorEnabled: false,
          pathname: '/dashboard/users',
          nodeEnv: 'production',
        }),
      ).toBe(true);
    }
  });

  it('allows profile so the user can enroll', () => {
    expect(
      requiresMfaEnrollment({
        role: 'SUPER_ADMIN',
        twoFactorEnabled: false,
        pathname: '/dashboard/profile',
        nodeEnv: 'production',
      }),
    ).toBe(false);
  });

  it('does not require MFA when already enabled or for operational roles', () => {
    expect(
      requiresMfaEnrollment({
        role: 'ADMIN',
        twoFactorEnabled: true,
        pathname: '/dashboard/users',
        nodeEnv: 'production',
      }),
    ).toBe(false);
    expect(
      requiresMfaEnrollment({
        role: 'STAFF',
        twoFactorEnabled: false,
        pathname: '/dashboard/users',
        nodeEnv: 'production',
      }),
    ).toBe(false);
  });
});

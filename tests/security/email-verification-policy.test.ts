import { describe, expect, it } from 'vitest';
import { requiresVerifiedEmail } from '@/lib/auth/email-verification';

const base = {
  pathname: '/dashboard/progress',
  isServerAction: true,
  emailVerified: false,
  nodeEnv: 'production' as const,
};

describe('email verification policy', () => {
  it('does not block development', () => {
    expect(requiresVerifiedEmail({ ...base, nodeEnv: 'development' })).toBe(false);
  });

  it('blocks sensitive mutations and exports in production', () => {
    expect(requiresVerifiedEmail(base)).toBe(true);
    expect(
      requiresVerifiedEmail({ ...base, isServerAction: false, pathname: '/api/documents/doc-1' }),
    ).toBe(true);
    expect(
      requiresVerifiedEmail({
        ...base,
        isServerAction: false,
        pathname: '/dashboard/progress/record-1/pdf',
      }),
    ).toBe(true);
  });

  it('allows read-only pages and profile actions', () => {
    expect(requiresVerifiedEmail({ ...base, isServerAction: false })).toBe(false);
    expect(
      requiresVerifiedEmail({
        ...base,
        pathname: '/dashboard/profile',
      }),
    ).toBe(false);
  });

  it('allows verified accounts', () => {
    expect(requiresVerifiedEmail({ ...base, emailVerified: true })).toBe(false);
  });
});

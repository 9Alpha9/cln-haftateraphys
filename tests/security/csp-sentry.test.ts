import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy } from '@/lib/security/csp';

describe('CSP untuk error monitoring', () => {
  it('mengizinkan ingest Sentry tanpa membuka connect-src ke seluruh internet', () => {
    const policy = buildContentSecurityPolicy('nonce-uji', false);
    expect(policy).toContain('https://*.ingest.sentry.io');
    expect(policy).toContain('https://*.ingest.us.sentry.io');
    expect(policy).not.toContain("connect-src *");
    expect(policy).toContain("default-src 'self'");
  });

  it('tetap memblokir objek dan frame pihak ketiga', () => {
    const policy = buildContentSecurityPolicy('nonce-uji', false);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'self'");
  });
});

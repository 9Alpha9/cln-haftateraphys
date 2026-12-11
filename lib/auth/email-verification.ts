/**
 * Kebijakan verifikasi email untuk operasi sensitif.
 *
 * - Hanya production (development/testing dengan akun dummy tetap berjalan).
 * - Mutasi server action dan export/print rekam wajib email terverifikasi.
 * - Halaman profil dikecualikan agar pengguna dapat mengirim verifikasi.
 */
export function requiresVerifiedEmail(input: {
  pathname: string | null;
  isServerAction: boolean;
  emailVerified: boolean;
  nodeEnv: string | undefined;
}): boolean {
  if (input.nodeEnv !== 'production') return false;
  if (input.emailVerified) return false;

  const pathname = input.pathname ?? '';
  const isProfile = pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile/');
  if (isProfile) return false;

  const isSensitiveRead =
    pathname.startsWith('/api/documents/') ||
    pathname.endsWith('/pdf') ||
    pathname.endsWith('/print');

  return input.isServerAction || isSensitiveRead;
}

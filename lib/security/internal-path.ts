/**
 * Validasi tujuan navigasi internal (anti open-redirect).
 *
 * Nilai dari query string (`from`, `next`, `redirect`) TIDAK boleh dipercaya.
 * Hanya path absolut same-origin yang diterima. Protocol-relative (`//evil`),
 * backslash (`/\evil`), control character, dan nilai ter-encode yang berubah
 * menjadi salah satu bentuk di atas ditolak.
 */

const MAX_INTERNAL_PATH_LENGTH = 512;

function decodeOnce(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function hasUnsafeCharacters(value: string): boolean {
  // Control chars, backslash, dan whitespace tidak pernah valid pada pathname.
  return /[\u0000-\u001f\u007f\\\s]/.test(value);
}

export function isSafeInternalPath(value: string | null | undefined): value is string {
  if (!value) return false;
  if (value.length > MAX_INTERNAL_PATH_LENGTH) return false;
  if (!value.startsWith('/') || value.startsWith('//')) return false;
  if (hasUnsafeCharacters(value)) return false;

  const decoded = decodeOnce(value);
  if (decoded === null) return false;
  if (!decoded.startsWith('/') || decoded.startsWith('//')) return false;
  if (hasUnsafeCharacters(decoded)) return false;

  return true;
}

export function isDashboardPath(value: string | null | undefined): boolean {
  if (!value) return false;
  return value === '/dashboard' || value.startsWith('/dashboard/');
}

/**
 * Destinasi recovery yang aman. `fallback` wajib berupa path internal yang
 * sudah pasti aman (konstanta di pemanggil), bukan input pengguna.
 */
export function resolveSafeInternalPath(
  value: string | null | undefined,
  fallback: string,
): string {
  return isSafeInternalPath(value) ? value : fallback;
}

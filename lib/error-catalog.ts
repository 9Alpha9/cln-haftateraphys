import { isDashboardPath, isSafeInternalPath } from '@/lib/security/internal-path';

/**
 * Hafta Unified Error System — konfigurasi tunggal.
 *
 * Modul ini hanya berisi data dan helper murni (tanpa React/DOM) sehingga bisa
 * dipakai server component, client component, boundary, dan halaman status.
 * Presentasi visual berada di `components/errors/*`.
 */

export type AppErrorCode =
  | 400
  | 401
  | 403
  | 404
  | 408
  | 409
  | 413
  | 422
  | 429
  | 500
  | 502
  | 503
  | 504;

export type ErrorIllustration =
  | 'session'
  | 'forbidden'
  | 'not-found'
  | 'server'
  | 'maintenance';

export type ErrorInfo = {
  code: AppErrorCode;
  title: string;
  description: string;
  illustration: ErrorIllustration;
};

const CATALOG: Record<AppErrorCode, ErrorInfo> = {
  400: {
    code: 400,
    title: 'Permintaan tidak valid',
    description: 'Data yang dikirim tidak dapat diproses. Periksa kembali isian Anda.',
    illustration: 'server',
  },
  401: {
    code: 401,
    title: 'Sesi Anda telah berakhir',
    description: 'Silakan masuk kembali untuk melanjutkan penggunaan layanan Hafta.',
    illustration: 'session',
  },
  403: {
    code: 403,
    title: 'Anda tidak memiliki akses',
    description: 'Akun Anda tidak memiliki izin untuk membuka halaman ini.',
    illustration: 'forbidden',
  },
  404: {
    code: 404,
    title: 'Halaman tidak ditemukan',
    description: 'Halaman yang Anda cari mungkin telah dipindahkan atau tidak lagi tersedia.',
    illustration: 'not-found',
  },
  408: {
    code: 408,
    title: 'Waktu permintaan habis',
    description: 'Server tidak menerima permintaan tepat waktu. Periksa koneksi lalu coba lagi.',
    illustration: 'server',
  },
  409: {
    code: 409,
    title: 'Data sudah berubah',
    description: 'Data yang Anda buka sudah diperbarui pengguna lain. Muat ulang halaman untuk melihat data terbaru.',
    illustration: 'server',
  },
  413: {
    code: 413,
    title: 'Berkas terlalu besar',
    description: 'Ukuran berkas melebihi batas yang diizinkan. Pilih berkas lain yang lebih kecil.',
    illustration: 'server',
  },
  422: {
    code: 422,
    title: 'Data belum lengkap',
    description: 'Beberapa isian belum memenuhi aturan validasi. Periksa kembali kolom yang ditandai.',
    illustration: 'server',
  },
  429: {
    code: 429,
    title: 'Terlalu banyak permintaan',
    description: 'Sistem membatasi jumlah percobaan untuk melindungi akun dan data pasien. Tunggu beberapa saat.',
    illustration: 'server',
  },
  500: {
    code: 500,
    title: 'Halaman belum dapat dimuat',
    description: 'Terjadi kendala pada server saat memuat halaman ini. Silakan coba kembali.',
    illustration: 'server',
  },
  502: {
    code: 502,
    title: 'Layanan sedang tidak tersedia',
    description: 'Server menerima respons yang tidak valid dari layanan pendukung. Silakan coba lagi.',
    illustration: 'server',
  },
  503: {
    code: 503,
    title: 'Kami sedang melakukan pemeliharaan',
    description:
      'Layanan Hafta sedang dipelihara untuk meningkatkan kualitas layanan. Silakan kembali beberapa saat lagi.',
    illustration: 'maintenance',
  },
  504: {
    code: 504,
    title: 'Server tidak merespons',
    description: 'Permintaan memakan waktu terlalu lama untuk diselesaikan. Periksa koneksi lalu coba lagi.',
    illustration: 'server',
  },
};

const SUPPORTED_CODES = Object.keys(CATALOG).map(Number) as AppErrorCode[];

const INCIDENT_REFERENCE_PATTERN = /^HF-\d{3}-[A-Z0-9]{4,20}$/;

export function normalizeErrorCode(value: string | number | null | undefined): AppErrorCode {
  const code = Number(value);
  return SUPPORTED_CODES.includes(code as AppErrorCode) ? (code as AppErrorCode) : 500;
}

export function getErrorInfo(value: string | number | null | undefined): ErrorInfo {
  return CATALOG[normalizeErrorCode(value)];
}

function randomToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  }
  return Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0');
}

/**
 * Token deterministik untuk render SSR + hydration ketika error tidak punya
 * digest (mis. error client). Seed berasal dari `useId()` React sehingga stabil
 * di server dan client, tetapi tidak dapat dikorelasikan ke log server — jangan
 * mengklaim sebaliknya pada UI.
 */
function stableToken(seed: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 8);
}

/**
 * Referensi insiden yang aman ditampilkan dan tidak memuat data pasien.
 *
 * Bila server memberikan `digest`, referensi diturunkan dari digest tersebut
 * sehingga benar-benar dapat dikorelasikan dengan log server. Tanpa digest,
 * token dibuat acak atau dari `seed` deterministik (untuk menghindari hydration
 * mismatch); pemanggil WAJIB memoisasi hasilnya per occurrence.
 */
export function createIncidentReference(
  code: number,
  digest?: string | null,
  seed?: string | null,
): string {
  const suffix = digest?.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10).toUpperCase();
  if (suffix) return `HF-${code}-${suffix}`;
  if (seed) return `HF-${code}-${stableToken(seed)}`;
  return `HF-${code}-${randomToken()}`;
}

/** Sanitasi referral dari URL. Hanya format referensi Hafta yang diterima. */
export function normalizeIncidentReference(value: string | null | undefined): string | null {
  if (!value) return null;
  const normalized = value.trim().toUpperCase();
  return INCIDENT_REFERENCE_PATTERN.test(normalized) ? normalized : null;
}

/**
 * Waktu kejadian hanya ditampilkan bila datang sebagai timestamp valid dan
 * masih relevan (bukan masa depan jauh / insiden lama). Selain itu, baris
 * waktu dihilangkan daripada menampilkan waktu palsu.
 */
export function parseIncidentTimestamp(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;

  const now = Date.now();
  const timestamp = parsed.getTime();
  const fiveMinutesAhead = 5 * 60 * 1000;
  const sevenDaysAgo = 7 * 24 * 60 * 60 * 1000;
  if (timestamp > now + fiveMinutesAhead || timestamp < now - sevenDaysAgo) return null;

  return parsed.toISOString();
}

export function formatIncidentTimestamp(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(value));
}

export type ErrorOrigin = 'dashboard' | 'public' | 'auth';

const AUTH_PATH_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
] as const;

export function isAuthPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return AUTH_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function resolveErrorOrigin(pathname: string | null | undefined): ErrorOrigin {
  if (!pathname) return 'public';
  if (isDashboardPath(pathname)) return 'dashboard';
  return isAuthPath(pathname) ? 'auth' : 'public';
}

const ERROR_SURFACE_PATHS = ['/status', '/forbidden', '/unauthorized', '/maintenance'] as const;

function isErrorSurfacePath(pathname: string): boolean {
  const normalized = pathname.startsWith('/dashboard/')
    ? pathname.slice('/dashboard'.length)
    : pathname;
  return ERROR_SURFACE_PATHS.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

/**
 * Tujuan "Kembali ke halaman" pada halaman Informasi Kendala.
 *
 * Dashboard hanya boleh kembali ke dashboard, public tidak boleh masuk ke
 * dashboard, dan halaman error tidak boleh menjadi tujuan (mencegah loop).
 */
export function resolveIncidentBackTarget(input: {
  from: string | null | undefined;
  origin: 'dashboard' | 'public';
}): string {
  const fallback = input.origin === 'dashboard' ? '/dashboard' : '/';
  if (!isSafeInternalPath(input.from)) return fallback;

  const pathname = input.from.split('?')[0] ?? input.from;
  if (isErrorSurfacePath(pathname)) return fallback;

  if (input.origin === 'dashboard') {
    return isDashboardPath(pathname) ? input.from : fallback;
  }
  return isDashboardPath(pathname) ? fallback : input.from;
}

export function buildIncidentStatusHref(input: {
  code: AppErrorCode;
  origin: ErrorOrigin;
  reference?: string | null;
  from?: string | null;
}): string {
  const base = input.origin === 'dashboard' ? '/dashboard/status' : '/status';
  const params = new URLSearchParams({ code: String(input.code) });
  if (input.reference) params.set('ref', input.reference);
  if (input.from && isSafeInternalPath(input.from)) params.set('from', input.from);
  return `${base}?${params.toString()}`;
}

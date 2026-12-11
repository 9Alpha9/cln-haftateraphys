---
title: Hafta Unified Error System
version: 1.0.0
last_updated: 2026-12-03
status: implemented
source_of_truth_for:
  - error-page-presentation
  - error-context-and-recovery
  - incident-reference
---

# Hafta Unified Error System

Satu sistem presentasi, konteks, recovery, dan referensi insiden untuk seluruh
halaman error. Desain mengikuti **Minimal Clinical Error Interface** (open
layout, centered, ilustrasi semantik, satu primary action).

## 1. Prinsip

1. Error menjelaskan apa yang terjadi dan cara recovery.
2. Konteks aplikasi dipertahankan selama aman dan memungkinkan.
3. Dashboard tidak pernah diarahkan ke landing page sebagai recovery default.
4. Tidak ada data pasien, token, digest mentah, stack trace, atau payload di UI,
   URL, clipboard, atau log.
5. Satu implementasi presentasi dipakai bersama; tidak ada ErrorState per role.

## 2. Peta komponen

| Tanggung jawab | Implementasi |
| --- | --- |
| Konfigurasi kode, judul, deskripsi, ilustrasi | `lib/error-catalog.ts` |
| Presentasi bersama (anatomy, aksi, referensi) | `components/errors/error-state.tsx` |
| Ilustrasi semantik + micro-motion | `components/errors/error-illustration.tsx` |
| Context layout (dashboard/public/auth/standalone) | `components/errors/error-viewport.tsx` |
| Halaman Informasi Kendala | `components/errors/incident-report.tsx` |
| Copy referensi (feedback nyata) | `components/errors/copy-reference-button.tsx` |
| Fallback fatal mandiri | `components/errors/global-fatal-fallback.tsx` |
| Validasi path internal (anti open-redirect) | `lib/security/internal-path.ts` |

`ErrorState` hanya presentasi. Halaman/boundary menentukan konteks dan tujuan
recovery; jangan menambahkan query database ke komponen presentasi.

## 3. Matriks route dan boundary

| Route / file | Konteks | Shell | Recovery |
| --- | --- | --- | --- |
| `app/unauthorized/page.tsx` | auth-safe standalone | tidak | `/login` |
| `app/forbidden/page.tsx` | public | public navbar/footer | `/` |
| `app/dashboard/forbidden/page.tsx` | dashboard | sidebar/topbar | `/dashboard` |
| `app/not-found.tsx` | public | public navbar/footer | `/` |
| `app/dashboard/not-found.tsx` | dashboard | sidebar/topbar | `/dashboard` |
| `app/error.tsx` | mengikuti pathname | public chrome / standalone | retry; dashboard → `/dashboard` |
| `app/(auth)/error.tsx` | auth (di dalam AuthShell) | AuthShell | retry; `/login` |
| `app/dashboard/error.tsx` | dashboard | sidebar/topbar | retry; Informasi Kendala |
| `app/global-error.tsx` | standalone fatal | tidak ada provider | reload |
| `app/status/page.tsx` | public/auth | public navbar/footer | kembali ke origin aman |
| `app/dashboard/status/page.tsx` | dashboard | sidebar/topbar | kembali ke halaman dashboard |
| `app/maintenance/page.tsx` | standalone global | minimal brand | reload (cek ulang) |

Catatan App Router:

- `error.tsx` **tidak** menangkap error layout pada segment yang sama. Error
  `app/dashboard/layout.tsx` ditangkap `app/error.tsx`; karena shell sudah gagal,
  fallback dashboard-aware ditampilkan tanpa shell dan recovery ke `/dashboard`.
- `notFound()` dari page dirender oleh `not-found.tsx` terdekat di dalam layout,
  sehingga shell dashboard tetap ada.
- Layout dashboard membedakan route dikenal-tetapi-terlarang (404 in-shell,
  disclosure-safe) dari route tidak dikenal (dibiarkan ke catch-all agar
  `notFound()` berjalan). Respons HTTP untuk not-found yang terjadi setelah
  streaming dimulai dapat tetap `200` dengan UI 404 + `noindex`; ini batasan
  App Router, bukan kebocoran data.

## 4. Kontrak UI

- Open layout: tanpa outer card, tanpa nested card. Satu panel ringkas hanya
  untuk Informasi Kendala.
- Urutan: ilustrasi → kode error → heading → deskripsi → primary → secondary →
  metadata/referensi.
- Maksimal satu primary action (retry ATAU link). Secondary berupa text link.
- Referensi insiden hanya untuk 500 (dan 401/403/404 tidak menampilkannya).
- Dashboard: komposisi di tengah area `main` yang tersisa (bukan `100vh` penuh),
  sidebar/topbar tetap, `overflow` tidak dipaksa.
- Mobile-first: target sentuh ≥44px, tidak ada horizontal overflow, konten dapat
  di-scroll alami pada viewport pendek.
- Aksesibilitas: `h1`, `aria-labelledby`/`aria-describedby`, ilustrasi
  `aria-hidden`, `role="alert"` hanya untuk error runtime, feedback copy lewat
  `role="status"`, focus ring global, reduced motion dihormati.

## 5. Ilustrasi dan motion ownership

| Lapisan | Pemilik | Properti |
| --- | --- | --- |
| Outer error wrapper | CSS (`hafta-error-enter`) | opacity + translate Y, sekali saat mount |
| Ilustrasi | Motion (`motion/react`) | transform kecil, sekali, berhenti di posisi awal |
| Tipografi | statis | — |
| Button | global `Button` | background/color/transition |
| Retry icon | CSS `animate-spin` | rotasi saat pending |
| Copy feedback | state React | ikon/label, tanpa animasi layout |

- Hanya satu pemilik per properti per elemen.
- `prefers-reduced-motion: reduce` mematikan entrance CSS dan semua motion
  ilustrasi; konten dan fungsi tetap utuh.
- Global fatal fallback tidak memakai Motion/Tailwind/provider.

## 6. Referensi insiden

- Format: `HF-{kode}-{suffix}`.
- Bila `error.digest` tersedia, suffix diturunkan dari digest → dapat
  dikorelasikan dengan log server (`console.error` hanya digest/nama/pesan dev).
- Tanpa digest, suffix deterministik dari seed React (`useId`) agar SSR dan
  hydration sama; referensi ini **tidak** diklaim dapat dilacak di server.
- Referensi diteruskan ke halaman Informasi Kendala.
- Halaman status hanya menerima format referensi Hafta; nilai lain ditampilkan
  sebagai "Tidak tersedia".
- Copy sukses hanya setelah `navigator.clipboard.writeText` berhasil.

## 7. Keamanan recovery

- `from`/`next` divalidasi `isSafeInternalPath`: hanya path absolut same-origin,
  menolak `//host`, backslash, control character, whitespace, dan varian
  ter-encode.
- Dashboard hanya kembali ke path `/dashboard/*`; public tidak boleh masuk
  dashboard; halaman error tidak menjadi tujuan (mencegah loop).
- Login recovery tidak menerima return URL dari query (belum ada mekanisme
  return URL); setelah login tujuan tetap `/dashboard` yang diotorisasi.
- Retry hanya `reset()` boundary atau reload halaman; tidak ada retry mutation
  otomatis, auto-refresh, atau loop.
- 403 dashboard tidak membaca resource yang ditolak; route terlarang tetap 404
  in-shell sesuai kebijakan disclosure.

## 8. Verifikasi

- Unit: `tests/ui/error-system.test.ts` (path safety, referral, status href,
  referensi, catalog, route rules).
- E2E publik: `pnpm test:e2e:errors`.
- Runtime QA (dev/prod build): 401, 403 public/dashboard, 404 public/dashboard,
  500 public/auth/dashboard, dashboard shell failure, global fatal, status
  public/dashboard, 503 — termasuk clipboard, reduced motion, retry, overflow
  320–1920 px, dan sidebar expanded/collapsed.
- Temporary probe route/throw **tidak boleh** tertinggal di production.

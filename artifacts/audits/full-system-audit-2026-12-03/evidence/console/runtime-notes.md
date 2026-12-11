# Runtime / console notes

## Error system (current commit)

- 404 dashboard: `200` + UI 404 + `noindex` (streaming App Router), shell dashboard tetap.
- 403 dashboard: `200` + UI 403 dalam shell.
- Status dashboard: `200 + UI`.
- 401/404 public: `200`/`404` sesuai halaman.
- 500 public/auth/global: `500` (bukti QA sebelumnya); dashboard page boundary `200` karena streaming.
- Tidak ada redirect ke landing page dari dashboard.

## Hydration

- Satu event `Minified React error #418` tercatat pada `/dashboard/appointments` selama audit visual.
- 20 fresh load berikutnya tidak mereproduksi (0/20).
- Artefak audit awal memiliki listener leak yang menduplikasi event; angka 50 pada `visual-audit.json` tidak boleh dibaca sebagai 50 halaman.
- Status: suspected intermittent; perlu RUM/error monitoring.

## Rate limit

- 429 teramati saat login berulang (suite E2E form). Login form menampilkan pesan kredensial salah → UX-004.
- Retry-After dari proxy dihormati oleh beberapa probe; UI belum menampilkannya.

## Console noise

- 404 resource pada halaman not-found adalah disengaja.
- 429 during audit login burst adalah disengaja oleh rate limit.
- Tidak ada page error lain pada halaman final (setelah artefak listener leak dikoreksi).

## Session state hygiene

- `evidence/auth-states/*.json` berisi cookie sesi akun dummy; file ini dihapus dari working tree setelah pengujian.
- Sebuah commit otomatis eksternal (3db6fb0) sempat menambahkan file tersebut ke git history. Cookie dummy tetap harus dianggap token sensitif: rotasi sesi dan bersihkan history dengan persetujuan pemilik.
- `.gitignore` lokal ditambahkan pada direktori auth-states agar file baru tidak ikut ter-track.

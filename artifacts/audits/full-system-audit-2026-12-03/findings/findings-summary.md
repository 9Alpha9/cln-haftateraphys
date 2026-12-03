# Findings summary

Total 36.

## P0

- **INFRA-001** — Backup, restore, dan retensi rekam medis belum terbukti _(Confirmed missing control, High)_

## P1

- **A11Y-001** — Komponen Label merender <span>, seluruh label form tidak terasosiasi _(Confirmed, High)_
- **DATA-001** — Cek konflik jadwal dan insert appointment tidak atomik _(Confirmed (source + schema), High)_
- **SEC-001** — MFA belum diwajibkan untuk ADMIN dan SUPER_ADMIN _(Confirmed requirement gap, High)_
- **GAP-001** — Halaman /therapy-analysis menampilkan data klinis dummy dan klaim AI kepada pengguna _(Confirmed, High)_
- **INFRA-002** — Tidak ada monitoring error produksi, alert, atau health check _(Confirmed missing control, High)_

## P2

- **TEST-001** — Quality gate tidak lengkap: lint gagal dan CI melewatkan lint serta E2E _(Confirmed, High)_
- **SEC-002** — Verifikasi email tidak diwajibkan sebelum operasi sensitif _(Confirmed requirement gap, High)_
- **DATA-002** — Amandemen rekam dapat dibuat ganda karena check-then-insert tanpa constraint _(Confirmed (source + schema), High)_
- **DATA-003** — Perubahan consent dan flag intake tidak atomik _(Suspected, Medium)_
- **DATA-004** — Penghapusan akun memakai banyak raw SQL non-transaksional dan membocorkan pesan error internal _(Confirmed, High)_
- **A11Y-002** — Input pencarian pasien/progress hanya memakai placeholder _(Confirmed, High)_
- **A11Y-003** — Tabs grafik pasien memakai aria-controls tanpa tabpanel dan kontras tab tidak aktif gagal _(Confirmed, High)_
- **A11Y-004** — Product tour menambahkan atribut ARIA tidak valid ke elemen header _(Confirmed, High)_
- **A11Y-005** — Banyak target sentuh 40px, di bawah standar 44px proyek _(Confirmed, High)_
- **UX-001** — Product tour otomatis muncul terpisah di setiap halaman dan menutupi tugas _(Confirmed, High)_
- **PERF-001** — TTFB dashboard dingin 1,4 dtk dan LCP hingga 2,95 dtk; JS 579–608 KB _(Measured locally; production unverified, Medium)_
- **SEC-003** — Rate limit belum mencakup per akun, export/download, dan endpoint publik _(Confirmed missing control, High)_
- **ARCH-001** — Reproducibility dependency: next "latest", dua lockfile, dan dependency tidak terpakai _(Confirmed, High)_
- **UX-004** — Rate limit login ditampilkan sebagai "email atau kata sandi tidak sesuai" _(Confirmed, High)_

## P3

- **RESP-001** — Tabel Log Audit di mobile hanya dapat di-scroll horizontal tanpa affordance _(Confirmed, High)_
- **FUNC-001** — Route rule SUPER_ADMIN mengizinkan halaman yang justru menolak/redirect _(Confirmed, High)_
- **UI-001** — Design token drift: 466 hardcoded hex pada 68 file _(Confirmed, High)_
- **UI-002** — Hierarki H1 tidak konsisten (600/700/800; 28/30/48px) _(Confirmed, High)_
- **UX-002** — Indikator kekuatan kata sandi menampilkan "Kurang Kuat" sebelum pengguna mengetik _(Confirmed, High)_
- **ARCH-002** — Delapan UI primitive tidak terpakai dan dua animation engine berjalan paralel _(Confirmed / needs product decision, Medium)_
- **PRIV-001** — Audit metadata memuat email target dan catatan/reason bebas _(Confirmed, High)_
- **PRIV-002** — File cookie sesi akun dummy sempat masuk git history melalui commit otomatis _(Confirmed process incident; dummy tokens only, High)_
- **DATA-005** — Kolom appointments.rescheduled_from_id tidak memiliki foreign key _(Confirmed, High)_
- **PERF-002** — Aset gambar sumber besar (44 MB; logo/model 1–2 MB) _(Confirmed, High)_
- **A11Y-006** — Tidak ada skip link; hierarki heading footer melompat ke h3 _(Confirmed, High)_
- **UX-003** — Floating WhatsApp menutupi konten landing di 390px _(Confirmed, High)_
- **PERF-003** — Konten landing di bawah fold dirender opacity:0 sampai JS/scroll _(Confirmed, High)_
- **SEO-001** — Judul dokumen dashboard generik; judul login menduplikasi brand _(Confirmed, High)_
- **INFRA-003** — PUBLIC_APP_HOST tidak terdokumentasi di .env.example; isolasi host belum diuji _(Confirmed documentation gap, High)_
- **FUNC-002** — Tombol "Tambah Pengguna" untuk ADMIN membuka halaman "Daftarkan Pasien" _(Confirmed, High)_

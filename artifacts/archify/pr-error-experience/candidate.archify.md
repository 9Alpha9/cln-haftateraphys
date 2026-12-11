# Error experience: satu presentasi, banyak konteks {#top}

Semua halaman error kini memakai satu `ErrorState`; konteks dipilih `ErrorViewport`, dan tujuan recovery divalidasi `isSafeInternalPath`. Dashboard tidak lagi dilempar ke landing page sebagai default.

- Dashboard mempertahankan shell untuk 403, dan mengirim 404 HTTP asli lewat catch-all.[](source:error-contract)
- Referensi insiden `HF-500-{suffix}` hanya muncul untuk 500.[](source:error-state)
- `from` dan `next` dari query tidak dipercaya sebelum navigasi.[](source:internal-path)
- Range ini tidak menyentuh skema database maupun kontrak API publik.

@answer scope="origin/develop...HEAD · 3 commit · 233 file · +4494/−772"
@meta locale=en style=editorial quality_profile=showcase
@source error-contract title="docs/ERROR-SYSTEM.md" path=docs/ERROR-SYSTEM.md lines=1:140
@source internal-path title="lib/security/internal-path.ts" path=lib/security/internal-path.ts lines=25:37
@source error-state title="components/errors/error-state.tsx" path=components/errors/error-state.tsx lines=42:52

## Bagaimana satu error memilih presentasinya? {#system}

Halaman error tidak lagi punya varian per role. Boundary menyerahkan konteks ke `ErrorViewport`, lalu `ErrorState` merakit ilustrasi, kode, aksi, dan referensi dari satu katalog.

@architecture id=error-system title="Komponen sistem error dan tetangganya"
| user | Pengguna | external |
| router | App Router | backend |
| boundary | Boundary per segmen | frontend |
| viewport | ErrorViewport | frontend |
| state | ErrorState | frontend |
| catalog | error-catalog | backend |
| guard | isSafeInternalPath | security |
| status | Informasi Kendala | frontend |
| user > router | permintaan |
| router > boundary | error |
| boundary > viewport | konteks |
| viewport > state | render |
| state > catalog | getErrorInfo |
| status > guard | from / next | security |
| state > status | referensi | emphasis |

## Kapan pengguna tetap di dalam dashboard? {#recovery}

403 dari dashboard tidak lagi dialihkan ke halaman publik. Route yang dikenal dirender sebagai 404 di dalam shell; path yang tidak dikenal dibiarkan ke catch-all agar respons HTTP tetap 404.

@workflow id=recovery-flow title="Jalur keputusan recovery"
| lane surface | Permukaan error |
| lane context | Konteks dan izin |
| lane recovery | Recovery |
| throw | Error runtime | backend | surface |
| boundary | error.tsx | frontend | surface |
| origin | Tentukan origin | backend | context |
| decide | Shell tersedia? | security | context |
| retry | Retry | backend | recovery |
| safe | Tujuan aman | security | recovery |
| throw > boundary | | emphasis |
| boundary > origin | |
| origin > decide | |
| decide > retry | ya |
| retry > safe | link |

## Dari 500 ke referensi yang bisa dilaporkan {#reference}

Error 500 menghasilkan referensi yang bisa disalin pengguna. Status page hanya menerima format Hafta; nilai lain tampil sebagai tidak tersedia.

@sequence id=incident-ref title="500 sampai status page"
| actor user | Pengguna | external |
| actor state | ErrorState | frontend |
| actor catalog | error-catalog | backend |
| actor status | Status page | frontend |
| user | state | halaman error 500 |
| state | catalog | createIncidentReference |
| catalog | state | HF-500-{suffix} | return |
| user | state | salin referensi |
| state | user | clipboard ok | return |
| user | status | buka ?ref=HF-500 | |
| status | catalog | normalizeIncidentReference |
| catalog | status | format valid atau null | return |

@steps id=reference-steps
| render | ErrorState | Boundary menampilkan kode, judul, dan satu primary action. | incident-ref | state |
| claim | HF-500 | Suffix dari digest bila ada; tanpa digest, dari `useId`. | incident-ref | catalog |
| copy | Salin referensi | Sukses hanya setelah `navigator.clipboard.writeText` berhasil. | incident-ref | user |
| verify | Status page | Format Hafta dinormalkan sebelum ditampilkan. | incident-ref | status |

## Kapan perubahan ini mendarat? {#rollout}

Tiga commit pada 3 Desember 2026. Commit pukul 20:33 membawa inti sistem error; commit terakhir didominasi artefak audit.

@timeline id=rollout-timeline title="Tiga commit pada 3 Desember 2026"
| lane core | Inti sistem error |
| lane evidence | Dokumentasi dan audit |
| tour | 2026-12-03T18:37:24+07:00 | Tour copy pasien (5 file) | core | change |
| system | 2026-12-03T20:33:08+07:00 | Inti sistem error (65 file) | core | change |
| audit | 2026-12-03T23:48:20+07:00 | Audit artifacts (163 file) | evidence | action |

## File mana yang perlu dibaca lebih dulu? {#files}

| Area | File kunci | Perubahan |
| --- | --- | --- |
| Route publik | `app/error.tsx`, `app/global-error.tsx` | Fallback ikut pathname; fatal tanpa provider |
| Dashboard | `app/dashboard/layout.tsx`, `app/dashboard/forbidden/page.tsx` | 403 dan 404 dikenal dirender di dalam shell |
| Presentasi | `components/errors/` | `ErrorState` dirombak; lima komponen baru |
| Keamanan | `lib/security/internal-path.ts`, `lib/permissions/require-permission.ts` | Guard tujuan dan target 403 per konteks |
| Bukti | `tests/ui/error-system.test.ts`, `tests/e2e/error-experience.spec.ts` | 132 baris unit, 90 baris e2e |

## Apa yang tidak dibuktikan range ini? {#limits}

@callout id=limits level=warning title="Batas bukti di range ini"
Waterfall durasi tidak disertakan: repository tidak punya telemetri waktu, jadi angka apa pun akan ilustratif.
152 dari 233 file adalah screenshot audit dan artefak QA, bukan kode aplikasi.
Tidak ada migration database di range ini.
Kualitas visual belum ditinjau manual; yang lulus adalah validasi struktur dan layout.

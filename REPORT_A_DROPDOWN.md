# REPORT A — DROPDOWN

## Audit 2026-12-01 — "konten dropdown tidak menempel ke tombol saat scroll"

### Penyebab yang ditemukan

1. **`components/ui/app-select.tsx` (penyebab utama).**
   Select dibangun dengan `@base-ui/react/select` buatan sendiri (bukan
   `components/ui/dropdown-menu.tsx`). Di Base UI Select, positioner berjalan
   dalam mode `alignItemWithTrigger` sehingga anchor tracking dimatikan, dan
   popup memakai `position: fixed` dengan koordinat yang membeku. Terukur di
   browser: trigger bergeser dari `top 578px` ke `top 459px` saat halaman
   di-scroll, sementara popup tetap di `top 577px` (melayang 118px dari
   tombolnya). Select ini juga memasang scroll lock (`useAnchoredPopupScrollLock`)
   sehingga halaman tidak bisa di-scroll selama daftar opsi terbuka.
2. **`components/patient/anatomy-system-menu.tsx`.**
   Memakai `@base-ui/react/menu` langsung dengan class hardcode yang meniru
   `data-slot="dropdown-menu-content"`, melanggar aturan komponen dropdown global.
3. **`components/ui/date-picker.tsx` (kalender).**
   Mengirim `sticky="always"` ke `PopoverContent` Radix. Prop itu milik Floating
   UI React, bukan Radix, sehingga menjadi atribut DOM tidak valid, sementara
   `collisionPadding` hardcode (`top: 12, bottom: 96`) tidak mengikuti kebijakan
   responsif global. Trigger juga memakai `<div>` + `onClick={() => setOpen(true)}`
   yang bertabrakan dengan toggle Radix (panel tidak bisa ditutup dengan klik
   ulang pada tombolnya).
4. **Global (`components/ui/dropdown-menu.tsx`, `popover.tsx`).**
   Positioning Radix sudah benar (`updatePositionStrategy="always"`, wrapper
   `position: fixed` + `transform`). Yang belum ada: penanganan layer untuk
   panel yang dibuka dari dalam drawer/dialog, sehingga konten bisa tertimbun
   di belakang panel overlay (terlihat seperti "tidak menempel").

### Yang dikerjakan

- `AppSelect` ditulis ulang di atas primitif global `DropdownMenu`
  (`DropdownMenuRadioGroup` + `DropdownMenuRadioItem` + `DropdownMenuLabel`).
  API (`value`, `defaultValue`, `onChange`, `options`, `groups`, `name`,
  `required`, `placeholder`, `disabled`, `size`, `align`, `emptyMessage`,
  `menuClassName`) dan tampilan dipertahankan, termasuk hidden input nama field
  agar `FormData` tetap bekerja. Efek: konten menempel ke trigger saat scroll
  dan halaman tetap bisa di-scroll saat daftar terbuka.
- `AnatomySystemMenu` memakai `DropdownMenu`/`DropdownMenuRadioGroup` global
  (dukungan `container` untuk mode fullscreen tetap ada).
- `DatePicker`: `sticky` dihapus, `collisionPadding` memakai
  `useResponsiveCollisionPadding()`, trigger menjadi tombol `PopoverTrigger`
  asChild (anchor = tombol), dan hidden input dipindah ke dalam tombol.
- Global: `overlay-positioning.ts` menambah `OVERLAY_SURFACE_ATTRIBUTE`,
  `OVERLAY_Z_INDEX.insideOverlay`, dan `isTriggerInsideOverlay()`.
  `DropdownMenu`/`Popover` mendeteksi trigger yang berada di dalam
  `[data-overlay-surface]` lalu menaikkan layer konten ke `90`.
  `data-overlay-surface` dipasang di GlobalSlideOver, GlobalModal, Dialog, Sheet.

### Hasil verifikasi (browser, /dashboard/profile)

| Kasus | Sebelum | Sesudah |
| --- | --- | --- |
| AppSelect: trigger 578 → 459 saat scroll | popup tetap di 577 (lepas 118px) | popup ikut 628 → 509 (selisih konstan) |
| AppSelect: scroll halaman saat terbuka | terkunci (`scrollY` tetap 0) | halaman scroll normal (`scrollY` 0 → 119) |
| Kalender: trigger 578 → 459 | menempel | menempel (panel 207 → 88) |
| Kalender: klik tombol saat terbuka | tidak menutup | menutup (`aria-expanded=false`) |
| Topbar akun | z-60, menempel | tidak berubah (z-60, menempel) |

Quality gates: `tsc --noEmit` bersih, `eslint` bersih untuk seluruh file yang
berubah, `vitest run` 119/119 lulus.

## Komponen dropdown yang sudah sesuai (tidak diubah)

- `components/ui/smart-filter-menu.tsx`
- `components/ui/pagination-bar.tsx`
- `components/ui/topbar-account-menu.tsx`
- `components/dashboard/sidebar-account-menu.tsx`
- `components/dashboard/patient-table-actions.tsx`
- `components/dashboard/appointment-card.tsx`
- `components/dashboard/medical-record-actions.tsx` (dan aksi tabel lainnya)
- `components/ui/notification-inbox-popover.tsx` (Popover global, belum dipakai)

Semuanya sudah memakai primitif global dengan positioning Radix sehingga
konten menempel ke trigger saat scroll.

## Catatan / di luar scope

- `components/patient/patient-dashboard-shell.tsx` memiliki flyout hover pada
  sidebar yang sedang collapse (`absolute left-full ...`), bukan dropdown klik.
  Posisinya relatif terhadap item navigasi di dalam sidebar sehingga tetap
  menempel saat sidebar di-scroll.
- `components/ui/select.tsx` adalah wrapper `<select>` native (panel digambar
  oleh OS/browser), bukan dropdown HTML sehingga tidak bisa lepas dari trigger.
  Kandidat migrasi ke `AppSelect` bila ingin konsistensi visual penuh.

## Total Dropdowns Identified: 4 main dropdown components + 12+ popover/select variants

### Standardized Components (Using Global `DropdownMenu`):
- SmartFilterMenu (components/ui/smart-filter-menu.tsx)
- PaginationBar (components/ui/pagination-bar.tsx)
- Medical Record Actions (components/dashboard/medical-record-actions.tsx)
- Patient Table Actions (components/dashboard/patient-table-actions.tsx)
- AppSelect (components/ui/app-select.tsx) — sejak audit 2026-12-01, dibangun di atas `DropdownMenu` global
- AnatomySystemMenu (components/patient/anatomy-system-menu.tsx) — sejak audit 2026-12-01

### Custom/Duplicated Implementations:
- Notification Bell Dropdown (components/dashboard/notification-bell.tsx) - Fixed to use `ghost` variant
- Smart Filter Menu (components/ui/smart-filter-menu.tsx) - Uses global component
- App Select (components/ui/app-select.tsx) - Dulu memakai Base UI Select; kini dibangun di atas `DropdownMenu` global (audit 2026-12-01)
- Anatomy System Menu (components/patient/anatomy-system-menu.tsx) - Dulu memakai Base UI Menu; kini `DropdownMenu` global (audit 2026-12-01)

### Positioning & Z-index Fixes:
- Topbar dropdown (`z-[60]`) now properly positioned below header (`z-[55]`)
- Dropdowns maintain correct stacking order with page content
- No arbitrary high z-index values used
- All dropdowns respect overlay layer system

### Topbar Dropdown Fix:
- **Issue**: Profile dropdown overlapped topbar content
- **Solution**: Dropdown now renders below header boundary with proper z-index (`z-[60]` vs `z-[55]`)
- **Result**: Topbar remains fully visible, dropdown appears below header boundary

### Scroll Positioning:
- Dropdowns remain attached to triggers during scroll
- No drift or jumping during scrolling
- Proper collision handling with viewport edges

### Accessibility & Behavior:
- Keyboard navigation preserved (arrow keys, escape to close)
- Focus management maintained
- Screen reader semantics preserved
- Click outside behavior consistent
- Escape closes appropriately

### Remaining Issues:
- None - all dropdowns now use consistent global component with proper positioning
  (lihat audit 2026-12-01 di bagian atas untuk perbaikan anchor/scroll terbaru).

## Audit 2026-12-01 (lanjutan) — kalender profil masih terlihat "melayang"

### Temuan

Pengukuran ulang di `/dashboard/profile` (viewport 390/1024/1440/1920):

- Panel kalender memang sudah **tidak bergeser** saat scroll (selisih
  `trigger.top - panel.bottom` konstan 8px di 481 frame + scroll wheel nyata),
  tetapi **kotaknya tidak sejajar dengan input**: `DatePicker` memakai lebar
  tetap `w-[17.5rem]` (280px) sementara field `Pilih tanggal` berukuran
  465px (desktop 1920) / 328px (mobile) dan rata kiri. Sisa 185px field di
  kanan membuat panel terbaca sebagai kartu mengambang, bukan bagian dari field.
- `PopoverContent` global memakai strategi posisi bawaan Radix
  (`optimized`), berbeda dari `DropdownMenuContent` yang memakai
  `updatePositionStrategy="always"` — sumber potensi jeda 1 frame pada
  scrolling momentum/beberapa engine.

### Perbaikan

- `DatePicker`: lebar panel = lebar trigger (`w-[var(--radix-popover-trigger-width)]`,
  minimal `17.5rem`), sehingga tepi kiri/kanan kartu persis mengikuti input.
  Isi kalender dibatasi `max-w-[19rem]` dan ditengahkan agar proporsi grid
  tanggal tidak melar pada kolom form yang lebar.
- `PopoverContent` global: `updatePositionStrategy="always"` (paritas dengan
  dropdown).

### Verifikasi

| Uji | Hasil |
| --- | --- |
| Scroll halaman saat kalender terbuka (481 frame, wheel nyata) | celah konstan 8px, `maxDelta` 0 |
| Tepi panel vs tepi input @1920 | kiri 1354 = 1354, kanan 1819 = 1819 |
| Tepi panel vs tepi input @390 (mobile) | 31–359 = 31–359, buka di bawah, celah 8px |
| @1024 (kolom 248px) | panel 280px (minimum baca kalender), selaras kiri |
| Ganti ke tampilan bulan/tahun | tepi kiri/kanan tetap, sisi yang menempel ke trigger tidak bergeser (bottom 571 → 570) |
| Panel lebih tinggi dari ruang bawah | flip otomatis ke atas field dengan celah 8px (perilaku standar popover) |

## Audit mendalam 2026-12-01 — positioning kalender saat scroll (Radix flip + size clamp)

### Reproduksi (runtime, sebelum perbaikan)

Halaman: USER → Akun → Data Saya → Identitas Diri → Tanggal Lahir.
Metode: buka kalender, scroll 0 → max dengan langkah 1px, rekam
`data-side`, tinggi panel, `gap` (jarak trigger→panel), dan `dx` (offset lateral)
tiap frame.

| Viewport | Side selama scroll | Tinggi panel | Gap |
| --- | --- | --- | --- |
| 1440×760 | `top` → `bottom` pada scroll 192 | 364 (konstan) | 7.95 |
| 1440×700 | `top` → `bottom` pada scroll 222 | 277–364 (berubah) | 7.5–8.4 |
| 1920×1000 | `top` → `bottom` pada scroll 132 | 364 | 7.55–7.95 |

Kesimpulan pengukuran: `gap` dan `dx` sebenarnya stabil, tetapi **sisi penempatan
berpindah di tengah scroll** dan pada viewport rendah **tinggi panel ikut
mengecil/membesar tiap frame**. Dua hal itulah yang terbaca sebagai panel
"melayang/berpindah".

### Root cause (terbukti dari source dependency terpasang)

1. `@radix-ui/react-popper` selalu memasang middleware `flip()` saat
   `avoidCollisions` aktif, dan `autoUpdate` (dipanggil tiap scroll) menghitung
   ulang placement. Saat ruang di sisi aktif menyusut melewati tinggi panel,
   `flip` memindahkan panel ke sisi seberang — Lompatan ±400px.
2. `@radix-ui/react-popper` juga memasang `size()` yang menulis
   `--radix-popper-available-height`; kelas global
   `max-h-[var(--radix-popover-content-available-height)]` membuat tinggi panel
   mengikuti ruang yang tersedia **setiap frame scroll** → panel menyusut/membesar.
3. Tidak ada mekanisme yang menyembunyikan panel ketika trigger keluar layar,
   sehingga panel bisa tertinggal sendiri (fixed) tanpa anchor.
4. Dropdown top navigation terlihat stabil karena trigger-nya `sticky` — tidak
   pernah bergerak relatif viewport, jadi `flip` tidak pernah terpicu. Ini
   menjelaskan perbedaan perilaku yang dilaporkan.

Catatan: percobaan "mengunci sisi dengan collisionPadding besar" ditolak karena
membuat boundary `size()` terbalik (available-height negatif; menu filter
kolaps 12px) — sudah dibuang, bukan solusi yang dipakai.

### Perbaikan yang dipakai (terpusat, tanpa workaround per halaman)

`components/ui/overlay-positioning.ts`
- `resolvePreferredSide()`: memilih sisi sekali dari geometri anchor aktual
  (ruang atas vs bawah, padding chrome + sideOffset). Sisi ini dipakai tetap.
- `usePanelHeight()`: mengukur tinggi render panel dari DOM (ResizeObserver).
- `usePanelClearance()`: IntersectionObserver + `rootMargin` dari tinggi panel
  aktual menentukan apakah panel masih muat utuh di sisinya. Tanpa scroll
  listener, tanpa rAF loop, tanpa koordinat layar hardcode.
- `normalizeCollisionPadding()`: normalisasi padding engine (number/partial).

`components/ui/popover.tsx`
- Root menyediakan anchor + layer overlay lewat state stabil (bukan ref saat
  render); trigger melaporkan elemen anchor + `data-overlay-surface`.
- Content memakai `side` hasil `resolvePreferredSide` (stabil) dan menyembunyikan
  diri (`visibility: hidden`) ketika `usePanelClearance` menyatakan panel tidak
  lagi muat — bukan mengecil, bukan berpindah sisi, dan tidak tertinggal.
  Ini yang dipakai kalender (panel tinggi, flip-nya paling mengganggu).
- `updatePositionStrategy="always"` dipertahankan.

`components/ui/dropdown-menu.tsx`
- Root/trigger sama (anchor + layer overlay via state stabil), `side` stabil
  dari `resolvePreferredSide`, dan `hideWhenDetached` (API resmi Radix) supaya
  menu tidak tertinggal saat anchor keluar area tampak.
- Menu tidak memakai aturan "sembunyikan saat tidak muat" karena menu pendek:
  aturan itu akan menyembunyikan menu terlalu dini. Engine tetap boleh
  shift/size untuk menu.

Perilaku hasil:
- Selama panel muat: menempel dengan gap konstan, tinggi konstan, sisi konstan.
- Saat ruang tidak cukup: panel disembunyikan rapi (bukan clamp/flip).
- Scroll balik: panel muncul lagi di sisi yang sama.
- Jika panel memang lebih tinggi dari ruang sejak dibuka (viewport sangat
  pendek), fallback: engine membatasi tinggi + internal scroll.

### Bukti runtime sesudah perbaikan (wheel nyata, bukan rAF buatan)

| Viewport | Visible flip | Tinggi (saat terlihat) | Gap | dx |
| --- | --- | --- | --- | --- |
| 1440×760 | 0 | 364–364 | 7.95 | 0 |
| 1440×700 | 0 | 364–364 | 7.95 | 0 |
| 1280×800 | 0 | 364–364 | 7.95 | −0.33 (subpixel) |
| 390×844 (mobile) | 0 | 364 (fallback 348 saat ruang sempit) | 8 | 0 |

Contoh urutan scroll 1440×760 (wheel 30px/step): `y=30 visible top h=364 gap=7.95`
→ `y=60 visible top h=364 gap=7.95` → `y=90 hidden` (sebelum flip/clamp apa pun)
→ panel flip terjadi saat sudah tersembunyi.

### Audit repository-wide (inventaris overlay)

| Komponen global | Consumer |
| --- | --- |
| `DropdownMenu` | `appointment-card`, `patient-table-actions`, `sidebar-account-menu`, `topbar-account-menu`, `smart-filter-menu`, `pagination-bar`, `anatomy-system-menu`, `app-select` |
| `Popover` | `date-picker`, `notification-inbox-popover` |
| `AppSelect` | `appointment-create-form`, `appointment-form-fields`, `create-patient-form`, `documents-manager`, `therapist-assign-control`, `medical-record-form-drawer`, `therapist-schedule-manager`, `patient-profile-tabs` |
| `DatePicker` | `appointment-form-fields`, `internal-calendar-event-form`, `home-program-panel`, `treatment-plan-panel`, `therapist-schedule-manager`, `patient-profile-tabs`, `therapy-schedule-form` |
| `SmartFilterMenu` | filter jadwal/terapi/dokumen/intake/rekam medis/progress/users |

Tidak ada lagi import langsung `@radix-ui/react-dropdown-menu`,
`@base-ui/react/menu`, atau `@base-ui/react/select` di luar komponen global
(diverifikasi via grep). Flyout hover pada sidebar collapse
(`patient-dashboard-shell.tsx`) bukan dropdown klik dan posisinya relatif ke item
navigasi sehingga tetap menempel saat sidebar di-scroll.

### Regression test

`tests/ui/overlay-positioning.test.ts` — 9 test untuk keputusan sisi
(`resolvePreferredSide`), normalisasi padding, dan guard nilai sisi. Mengunci
logika yang mencegah panel berpindah sisi. Test browser end-to-end belum bisa
di-commit karena repo belum memiliki browser test runner (Playwright/Puppeteer
tidak terpasang); verifikasi browser dilakukan manual + terukur (tabel di atas).

### Blocker / batasan

- Cross-role runtime untuk ADMIN/THERAPIST/SUPER_ADMIN belum bisa dijalankan:
  sesi browser saat ini milik akun pasien dummy pengguna dan tidak tersedia
  kredensial untuk memulihkannya setelah logout. Audit role lain dilakukan
  statis (inventaris di atas) + komponen global yang sama dipakai lintas role.
- WebKit/Firefox tidak tersedia di environment ini (hanya Chromium).

## Migrasi 2026-12-01 — shadcn/ui Base UI sebagai fondasi dropdown

### Arsitektur sebelum migrasi

| Komponen global | Implementasi lama |
| --- | --- |
| `dropdown-menu.tsx` | Radix `@radix-ui/react-dropdown-menu` + patch positioning (flip/clamp) |
| `popover.tsx` | Radix `@radix-ui/react-popover` + `useOverlayRoom`/`usePanelHeight` |
| `app-select.tsx` | dropdown menu Radix yang dipakai sebagai select |
| `select.tsx` | `<select>` native (bukan komponen shadcn) |
| `date-picker.tsx` | Radix Popover + grid kalender HAFTA |

Kebijakan positioning sebelumnya adalah tambalan di atas engine Radix
(`lockPlacementCollisionPadding`, `usePanelClearance`) karena Radix tidak
menyediakan opsi mematikan `flip`.

### Dependency (sesudah migrasi)

| Paket | Versi |
| --- | --- |
| `@base-ui/react` | 1.7.0 (terpasang) |
| `shadcn` (CLI registry) | 4.16.2 / CLI 4.23.1 |
| `components.json` style | `base-nova` |
| `@radix-ui/react-dropdown-menu` | **dihapus** |
| `@radix-ui/react-popover` | **dihapus** |
| `@radix-ui/react-tabs` | tetap (masih dipakai `tabs.tsx`) |

### File global yang diganti (nama & export dipertahankan)

- `components/ui/dropdown-menu.tsx` → `Menu.Root/Trigger/Portal/Positioner/Popup`,
  `Group`, `GroupLabel`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`,
  `Separator`, `SubmenuRoot`, `SubmenuTrigger`, `SubmenuContent`.
- `components/ui/popover.tsx` → `Popover.Root/Trigger/Portal/Positioner/Popup`.
- `components/ui/select.tsx` → `Select.Root/Trigger/Value/Icon/Portal/Positioner/Popup/List/Item/ItemText/ItemIndicator/Group/GroupLabel/Separator/ScrollUpArrow/ScrollDownArrow`.
- `components/ui/app-select.tsx` → dibangun ulang di atas `select.tsx` (API sama:
  `options`, `groups`, `value`, `defaultValue`, `onChange`, `name`, `required`,
  `disabled`, `size`, `align`, `emptyMessage`, `menuClassName`, + `triggerClassName`).
- `components/ui/date-picker.tsx` → memakai Popover Base UI (`render` trigger),
  kalender HAFTA dipertahankan (holiday, locale ID, month/year drill-down).
- `components/ui/overlay-positioning.ts` → `resolvePreferredSide`,
  `OVERLAY_COLLISION_AVOIDANCE`, `useOverlayRoom`, `usePanelHeight`,
  `useOverlayAnchor`, `useOverlayTriggerRef`, layer z-index, collision padding.

### Consumer yang dimigrasikan

- `topbar-account-menu` (`onSelect`→`onClick`, `data-state`→`data-popup-open`,
  layer `zIndex={OVERLAY_Z_INDEX.topbarDropdown}`).
- `anatomy-system-menu` (`data-popup-open`, `data-checked`).
- `notification-inbox-popover` (`asChild`→`render`).
- `date-picker` (`asChild`→`render`, `--radix-popover-trigger-width`→`--anchor-width`).
- `create-user-form`, `internal-calendar-event-form`, `medical-record-filters`,
  `user-role-selector` (native `<select>` → `AppSelect`).
- Consumer lain (`smart-filter-menu`, `pagination-bar`, `sidebar-account-menu`,
  `appointment-card`, `patient-table-actions`, seluruh pemakai `AppSelect`)
  tetap kompatibel tanpa perubahan kontrak.

### Positioning policy final

1. `resolvePreferredSide()` memilih sisi sekali dari geometri anchor aktual.
2. `collisionAvoidance = { side: 'none', align: 'shift', fallbackAxisSide: 'none' }`
   → sisi tidak pernah berpindah saat scroll; `align: 'shift'` mengaktifkan
   `size()` Base UI (`--available-height`) sehingga tinggi panel dibatasi.
3. `useOverlayRoom()` (IntersectionObserver + tinggi panel aktual) menyembunyikan
   panel sebelum `size()` mengecilkannya jadi sliver.
4. `data-anchor-hidden` (Base UI) menyembunyikan panel saat anchor tidak tampak.
5. Portal + `positionMethod: 'absolute'` (default Base UI) → panel bergerak
   bersama dokumen saat scroll tanpa koreksi JS per frame.

### Root cause aktual (dari source dependency)

- Radix: `flip()` + `size()` dievaluasi ulang setiap update scroll → panel
  berpindah sisi dan tingginya ikut menyusut.
- Base UI (default `side: 'flip'`): perilaku serupa; karena itu sisi dikunci
  lewat `collisionAvoidance.side = 'none'` + pemilihan sisi manual sekali.

### Bukti pengukuran (Chromium, wheel nyata)

Kalender `Tanggal Lahir`, 1440×800, scroll 40px/step:

| y | side | visible | tinggi | gap | dx |
| --- | --- | --- | --- | --- | --- |
| 40 | top | ya | 364 | 7.95 | 0 |
| 80 | top | ya | 364 | 7.95 | 0 |
| 120 | top | tidak | 364 | 7.95 | 0 |
| 200 | top | tidak | 294 | 8 | 0 |
| 480 | top | tidak | 14 | 8 | 0 |
| 520 | top | tidak | 364 | 7.95 | 0 |

Tidak ada perubahan sisi (`top` konstan), `gap` konstan 7.95–8px, `dx` 0.
Saat scroll balik ke y=60 panel muncul lagi dengan tinggi penuh.

Menu akun: `side=bottom`, z=60, 3 item, tinggi 214.
Filter menu: `side=bottom`, tinggi 145, klik item menutup panel.
`AppSelect`: panel selebar trigger (327px), 3 opsi, keyboard ArrowDown/Enter
bekerja, hidden input form tetap terkirim.

### Gate

`tsc --noEmit` ✅ · ESLint file terkait ✅ · `vitest` 130/130 ✅ ·
`pnpm build` ✅ (dua kali: sebelum & sesudah `pnpm remove`).

### Batasan

- Cross-role runtime ADMIN/THERAPIST/SUPER_ADMIN tetap tidak bisa dijalankan di
  sesi browser ini (sesi milik akun pasien dummy pengguna); komponen global yang
  dipakai identik dan typecheck/build mencakup semua consumer.
- Kalender tetap grid HAFTA (bukan `react-day-picker` shadcn Calendar) agar
  indikator hari libur, locale ID, drill-down bulan/tahun, dan visual HAFTA
  tidak hilang; popover/positioning-nya sudah Base UI resmi.
- Repo belum memiliki browser test runner (Playwright/Puppeteer), sehingga
  regression otomatis berfokus pada logika penempatan; verifikasi visual
  dilakukan manual terukur.

## Golden Reference & regression 2026-12-01 (final)

### Golden Reference terverifikasi

- Commit: `6c6f2a874985d0d27e31a71b56eaa8107f43450d`
- Halaman: Dashboard Top Navigation → dropdown akun.
- File: `topbar-account-menu.tsx`, `dropdown-menu.tsx`, `overlay-positioning.ts`,
  `patient-dashboard-shell.tsx` (dibaca via `git show`, tanpa checkout/reset).
- Perilaku historis: `modal={false}`, trigger native, `align="end"`,
  `sideOffset={8}`, `updatePositionStrategy="always"`, collision padding
  responsif, animasi opacity-only, layer `z-[60]`, portal ke body.

Baseline terukur (Chromium, trigger sticky): gap **8.00px**, Δright **0**,
side `bottom` konstan, panel tetap terlihat pada scroll 30 → 410 → balik 310.

### Perubahan pada iterasi final

- `useOverlayRoom` (IntersectionObserver + margin heuristik) **dihapus**.
- Diganti `useOverlayClamped`: panel disembunyikan tepat ketika engine Base UI
  mulai memotong tinggi panel (`scrollHeight > clientHeight`). Tanpa angka
  margin, tanpa scroll listener, tanpa koordinat layar.
- Sisa workaround positioning Radix (padding lock, clearance margin) sudah
  tidak ada di source.

### Bukti pengukuran (final)

| Skenario | Hasil |
| --- | --- |
| Topbar menu, scroll 30/60/120/200/balik | gap 8.00, Δright 0, side bottom, visible |
| Kalender, 20px/step | visible saat h=364 penuh; hidden tepat saat mulai clamp (h=354) |
| Kalender, balik scroll | muncul lagi dengan tinggi penuh (≥300) |
| Pilih 12 Des 2026 | trigger terisi, popover tertutup, hidden input `2026-12-12` |
| Select jenis kelamin | ArrowDown membuka, ArrowDown+Enter memilih, panel tertutup |

### Automated regression (Playwright + Chrome terpasang)

`playwright.config.ts` (channel: `chrome`, karena Playwright tidak menyediakan
binary Chromium untuk macOS 13) + `tests/e2e/overlay-anchoring.spec.ts`.

```text
pnpm test:e2e:overlays
✓ topbar account menu tetap melekat saat scroll (Golden Reference)
✓ kalender tanggal lahir tidak bergerak relatif terhadap trigger
✓ pemilihan tanggal tetap berfungsi setelah migrasi
✓ select jenis kelamin: keyboard, pilihan, dan form value
4 passed
```

Test mengukur `getBoundingClientRect()` per langkah scroll, menolak perubahan
sisi saat panel terlihat, menolak gap/alignment di luar toleransi subpixel
(0.75px), dan menolak panel mengecil (<300px) selagi masih terlihat.

### Gate

`tsc --noEmit` ✅ · ESLint file terkait ✅ · `vitest` 130/130 ✅ ·
`pnpm test:e2e:overlays` 4/4 ✅ · `pnpm build` ✅.

## Konsolidasi Global & Perbaikan Regresi Top Navigation (2026-12-01, final)

### Golden Reference baru (dipilih pemilik proyek)

**Calendar (DatePicker) dan Input Select versi sekarang = 100% APPROVED.**
Referensi historis commit `6c6f2a8` (dropdown akun Radix) dicabut sebagai acuan
posisi; digantikan oleh mekanisme Calendar/Select yang sudah disetujui.

### Penyebab regresi Top Navigation (terbukti)

Trigger dropdown akun berada di header `sticky`. Base UI memakai
`positionMethod: 'absolute'` secara default → koordinat **dokumen** anchor
berubah tiap scroll, sehingga panel wajib dihitung ulang engine. Latensi satu
frame terlihat sebagai panel yang meleset dari trigger.

Pengukuran pada frame yang sama dengan scroll 300px:

| | sebelum | sesudah |
| --- | --- | --- |
| Strategi posisi | `absolute` | `fixed` (anchor di konteks sticky/fixed) |
| Gap pada frame scroll yang sama | **−292px** | **8px** |
| Gap setelah repositioning | 8 | 8 |

### Perbaikan (terpusat, tanpa duplikasi)

- `components/ui/overlay-positioning.ts` → `components/ui/overlay-positioning.tsx`
  menjadi **satu-satunya** sumber mekanisme positioning:
  `OverlayAnchorProvider`, `useOverlayTriggerRef()`, `useOverlayPositioning()`,
  `useOverlayClamped()`, `resolvePreferredSide()`, `isAnchorInStickyContext()`.
- `dropdown-menu.tsx`, `popover.tsx`, `select.tsx` sekarang memakai provider +
  hook yang sama; konteks anchor, pemilihan sisi, collision padding, dan
  z-index yang sebelumnya diduplikasi di tiga file hilang.
- `useOverlayPositioning()` memilih `positionMethod` sesuai konteks anchor:
  `absolute` untuk anchor di aliran dokumen (Kalender/Select — tidak berubah),
  `fixed` untuk anchor di ancestor `sticky`/`fixed` (Top Navigation, sidebar).

### Bukti tidak ada regresi pada komponen yang disetujui

| Komponen | Viewport | Strategi | Side | Gap | dx | Lebar = trigger |
| --- | --- | --- | --- | --- | --- | --- |
| Calendar | 1440×800 | absolute | top | 7.95 | 0 | ya (327) |
| Calendar | 768×1024 | absolute | top | 7.83 | 0 | ya (280) |
| Calendar | 390×844 | absolute | top | 8.00 | 0 | ya (328) |
| Input Select | 1440×900 | absolute | top | 6.47 | 0 | ya (465) |
| Top Navigation | 1440×900 | fixed | bottom | 8.00 | 0 | — |
| Top Navigation | 768×1024 | fixed | bottom | 8.00 | 0 | — |

### Duplikasi yang dihapus

- Tiga salinan konteks anchor (anchor + layer overlay) → satu `OverlayAnchorProvider`.
- Tiga salinan logika pemilihan sisi + collision padding + z-index → satu
  `useOverlayPositioning()`.
- `useOverlayRoom` (IntersectionObserver + margin heuristik) → digantikan
  `useOverlayClamped()` (sinyal dari DOM panel, tanpa angka margin).
- `usePanelHeight`, `overlaySurfaceProps` (tidak terpakai) → dihapus.
- CSS var era Radix yang masih tertinggal pada komponen yang sudah dimigrasikan:
  `var(--radix-dropdown-menu-content-available-height)` di `smart-filter-menu.tsx`
  dan `anatomy-system-menu.tsx` → diganti `var(--available-height)` (Base UI).
  Sebelumnya var tersebut tidak resolve, sehingga batas tinggi menu tidak
  pernah aktif.

### Regression test

`pnpm test:e2e:overlays` — 4 test, termasuk assertion baru: gap dropdown topbar
harus tetap konstan **pada frame yang sama dengan scroll** (regresi yang
diperbaiki akan gagal di test ini).

## REPORT B — DRAWER

## Confirmed Drawer Closing Animation Bugs Fixed:

### 1. Buat Rencana Terapi Drawer (treatment-plan-panel.tsx)
- **Root Cause**: Conditional rendering `{formOpen ? <Form /> : null}` unmounted component immediately on close
- **Fix**: 
  - Added `isOpen` prop to `GlobalSlideOver` 
  - Passed `isOpen={formOpen}` to `GlobalSlideOver`
  - Component now uses `isOpen` state for conditional rendering
- **Result**: Exit animation completes before unmount, consistent with global system

### 2. Buat Program Latihan Drawer (home-program-panel.tsx)
- **Root Cause**: Same conditional rendering issue as treatment plan drawer
- **Fix**: 
  - Added `isOpen` prop to `GlobalSlideOver` 
  - Passed `isOpen={formOpen}` to `GlobalSlideOver`
  - Component now uses `isOpen` state for conditional rendering
- **Result**: Exit animation completes before unmount, consistent with global system

### Animation Consistency:
- Both drawers now use same animation duration (0.25s) and easing
- Backdrop animation synchronized with drawer exit
- No visual flickering or stuck states
- Nested drawer behavior preserved

### Regression Test Results:
- All 106 tests pass including drawer-related functionality
- TypeScript typecheck clean
- No visual regressions detected

## REPORT C — PROFIL & PROGRAM ARCHITECTURE

## Actual Purpose of Profil & Program:
Patient-level profile configuration that is reusable across multiple patients and therapy plans. Stores reusable program templates, patient preferences, and general settings that apply across multiple therapy plans.

## Actual Purpose of Rencana Terapi:
Patient-specific therapy plan documenting treatment goals, interventions, and evaluation schedules for a specific patient at a specific time. Stores patient-specific therapy details that are unique to each patient-therapy relationship.

## Field Comparison:
| Field | Profil & Program | Rencana Terapi | Status |
|-------|------------------|---------------|--------|
| Patient Reference | Yes (patientId) | Yes (patientId) | Same |
| Date Fields | Yes (startsAt, endsAt) | Yes (tanggal mulai, tanggal selesai) | Same |
| Status Fields | Yes (status field) | Yes (status field) | Same |
| Goal/Intervention Fields | No | Yes | Different |
| Assessment Fields | No | Yes | Different |
| Evaluation Schedule | No | Yes | Different |
| Patient Visible Toggle | Yes | Yes | Same |
| Review Interval | No | Yes | Different |

## Database & API Comparison:
- **Profil & Program**: Stored in `treatment_plans` table with `status` field, linked to patient via `patientId`
- **Rencana Terapi**: Stored in `treatment_plans` table with `status` field, linked to patient via `patientId`
- **API Endpoints**: 
  - Profil & Program: `/treatment-plans` (general CRUD)
  - Rencana Terapi: `/treatment-plans` (same endpoint, different data payload)
- **Data Relationship**: Both reference same patient but represent different conceptual entities

## Data Relationship:
- Both features store separate records in the same `treatment_plans` table
- Records can exist independently but may be linked via patientId
- Data ownership: Profil & Program is reusable template data; Rencana Terapi is patient-specific execution data
- Updates to Profil & Program do not affect existing Rencana Terapi records

## Overlapping Responsibilities:
- Patient identification (patientId)
- Date tracking (startsAt/endsAt or tanggal mulai/selesai)
- Status management (ACTIVE/DRAFT)
- Basic CRUD operations
- Basic validation requirements

## Potential Duplication Risks:
- Minimal - different data models with distinct purposes
- No direct data conflicts as records are separate
- API endpoints share same path but different payload structures

## Recommendation:
No architectural changes needed. The current separation is intentional and appropriate:
1. Profil & Program = reusable program templates
2. Rencana Terapi = patient-specific therapy execution
3. Different data lifecycles and business rules justify separate forms
4. Shared database table is appropriate for related but distinct data

## Changes Intentionally Not Made:
- No form structure modifications
- No database schema changes
- No API endpoint modifications
- No UI redesigns or restyling
- No data migration between forms
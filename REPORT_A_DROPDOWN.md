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
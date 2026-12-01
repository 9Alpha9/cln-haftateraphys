# HAFTA Dropdown & Floating Overlay Standard

> Status: WAJIB (non-negotiable)
> Canonical untuk seluruh dropdown, select, popover, date picker, dan menu mengambang.
> Terakhir diperbarui: 2026-12-01

Dokumen ini menetapkan kontrak perilaku overlay HAFTA. Implementasi boleh
berkembang, tetapi **kontrak di bawah tidak boleh mengalami regresi**.

---

## 1. Golden Reference (dinyatakan benar oleh pemilik proyek)

| Item | Nilai |
| --- | --- |
| Repository | `9Alpha9/cln-haftateraphys` |
| Commit | `6c6f2a874985d0d27e31a71b56eaa8107f43450d` |
| Halaman | Dashboard Top Navigation → dropdown akun |
| File referensi | `components/ui/topbar-account-menu.tsx`, `components/ui/dropdown-menu.tsx`, `components/ui/overlay-positioning.ts`, `components/patient/patient-dashboard-shell.tsx` |

Perilaku historis yang menjadi standar:

- Root `DropdownMenu` dengan `modal={false}` (scroll halaman tidak dikunci).
- Trigger native (satu elemen `<button>`), bukan nested button.
- `align="end"`, `sideOffset={8}`, layer `z-[60]` di atas topbar (`z-[55]`).
- `updatePositionStrategy="always"` (posisi diperbarui tiap frame scroll).
- Collision padding responsif dari `overlay-positioning.ts`
  (topbar 76px, bottom-nav mobile 80px / desktop 16px, tepi 12px).
- Animasi **opacity-only** (`fade-in-0`/`fade-out-0`, `duration-100`); tidak ada
  slide/scale pada layer positioning.
- Panel di-portal ke `document.body`; posisi dihitung engine floating.

Bukti baseline (terukur, Chromium, trigger sticky):

| Scroll | Side | Gap | Δright | Visible |
| --- | --- | --- | --- | --- |
| 30 | bottom | 8.00 | 0 | ya |
| 90 | bottom | 8.00 | 0 | ya |
| 210 | bottom | 8.00 | 0 | ya |
| 410 | bottom | 8.00 | 0 | ya |
| 310 (balik) | bottom | 8.00 | 0 | ya |

Karena trigger sticky, panel tidak bergerak relatif trigger sama sekali.

---

## 2. Fondasi resmi

- **shadcn/ui varian Base UI** (`@base-ui/react`), style `base-nova`.
- Registry resmi: `ui.shadcn.com/r/styles/base-nova/{dropdown-menu,popover,select}.json`.
- Dilarang mencampur API Radix (`asChild`, `onSelect`, `data-[state=*]`,
  `--radix-*`) dengan Base UI di komponen yang sama.

## 3. Komponen global kanonik (single source of truth)

| Kebutuhan | Komponen |
| --- | --- |
| Menu aksi / navigasi / filter / aksi tabel / submenu | `components/ui/dropdown-menu.tsx` |
| Pemilihan nilai pada form | `components/ui/app-select.tsx` (di atas `components/ui/select.tsx`) |
| Panel interaktif (kalender, konten bebas) | `components/ui/popover.tsx` |
| Pemilih tanggal | `components/ui/date-picker.tsx` |
| Kebijakan positioning bersama | `components/ui/overlay-positioning.ts` |

Aturan pemilihan:

- DropdownMenu **bukan** untuk memilih nilai form.
- Select **bukan** untuk menu aksi.
- Popover untuk konten interaktif, bukan daftar aksi.
- Jangan memaksa seluruh overlay menjadi DropdownMenu.

## 4. Kontrak: Strict Anchor Attachment

1. Panel melekat pada **actual trigger element** (bukan wrapper dekoratif).
2. Panel di-portal; posisi dihitung engine library (Base UI Positioner).
3. Tidak ada perhitungan koordinat manual, `fixed` coordinates, timeout,
   `setInterval`, atau rAF loop untuk koreksi posisi.
4. Positioning layer (Positioner) dan visual layer (Popup) terpisah:
   transform milik Positioner, animasi milik Popup.

## 5. Kontrak: Zero Relative Movement

Selama scroll (normal, cepat, balik arah, trackpad, wheel, nested container):

- Jarak trigger→panel konstan (toleransi hanya subpixel rounding).
- Alignment horizontal/vertikal konstan.
- Tidak ada jitter, jumping, delayed positioning, atau perpindahan sisi.
- Jika trigger diam (sticky), panel diam.
- Jika trigger bergerak, panel bergerak sebagai satu kesatuan.

Kebijakan saat ruang tidak cukup (dipilih salah satu, **bukan** menggeser panel
secara independen):

- panel dibatasi ukurannya + internal scroll, atau
- panel disembunyikan (`data-anchor-hidden` / deteksi clamp), atau
- panel ditutup.

Implementasi saat ini:

| Overlay | Kebijakan |
| --- | --- |
| DropdownMenu | sisi dikunci (`collisionAvoidance.side='none'`), `size()` clamp + internal scroll, `hideWhenDetached`/`data-anchor-hidden` |
| Select | idem DropdownMenu, `alignItemWithTrigger={false}` |
| Popover/DatePicker | sisi dikunci, panel disembunyikan tepat saat engine mulai memotong tinggi panel (`useOverlayClamped`) |

## 6. Kebijakan collision

`OVERLAY_COLLISION_AVOIDANCE` (di `overlay-positioning.ts`):

```ts
{ side: 'none', align: 'shift', fallbackAxisSide: 'none' }
```

- `side: 'none'` → panel tidak pernah flip saat scroll (sisi dipilih sekali
  lewat `resolvePreferredSide()` dari geometri anchor).
- `align: 'shift'` → hanya koreksi sumbu alignment; sekaligus mengaktifkan
  `size()` Base UI sehingga `--available-height` tersedia.
- `fallbackAxisSide: 'none'` → tidak ada fallback ke sisi lain.

Jangan mengubah konfigurasi ini tanpa regression test browser.

## 7. Kebijakan animasi

- Opacity-only (`data-open:fade-in-0`, `data-closed:fade-out-0`, `duration-100`).
- Dilarang slide/scale/transition-all pada Positioner.
- Transform pada Positioner adalah milik engine, bukan CSS animasi.

## 8. Kebijakan portal & layer

- Semua panel di-portal ke `document.body` (atau `container` fullscreen).
- Layer default: dropdown `54`, topbar dropdown `60`, popover/select `70`,
  konten dari dalam drawer/dialog (`[data-overlay-surface]`) `90`.
- Drawer/dialog/modal/sheet wajib menandai panelnya dengan `data-overlay-surface`
  agar overlay di dalamnya tidak tertimbun.

## 9. Responsif

- Mobile-first; `useResponsiveCollisionPadding()` memberi bottom-nav 80px di
  mobile dan 16px di desktop.
- Panel tidak boleh menutupi bottom navigation atau topbar.
- Lebar panel select/popover mengikuti anchor (`--anchor-width`).

## 10. Aksesibilitas

- Trigger adalah satu elemen interaktif native (tidak nested button).
- Keyboard: ArrowUp/Down, Home/End, Enter/Space, Escape, typeahead.
- Fokus kembali ke trigger setelah panel ditutup.
- `aria-expanded`, `aria-haspopup`, `role="menu"/"menuitemradio"/"option"`
  berasal dari primitive resmi.
- State disabled tidak dapat diaktifkan lewat klik/keyboard.

## 11. Regression testing (wajib untuk setiap perubahan global overlay)

Minimal harus diuji di browser:

1. Scroll normal, cepat, balik arah (wheel + trackpad).
2. Nested scroll container, drawer scroll, modal scroll.
3. Trigger mendekati tepi viewport dan keluar viewport.
4. Open/close berulang, Escape, click outside, focus restoration.
5. Keyboard navigation dan pemilihan nilai.
6. Form submission (select) dan selected state.
7. Fullscreen portal dan submenu.
8. Mobile (Mobile Gate) → tablet → desktop.

Pengukuran wajib memakai `getBoundingClientRect()` untuk gap dan alignment per
frame scroll. Toleransi hanya subpixel rounding.

Perintah (bila Playwright tersedia):

```bash
pnpm test:e2e:overlays
```

## 12. Dilarang

- Membuat dropdown/popover/select global baru atau duplikat
  (`*-v2`, `*-new`, `*-fixed`, `custom-*`, `legacy-*`).
- Import primitive langsung (`@base-ui/react/menu|popover|select`,
  `@radix-ui/react-dropdown-menu|popover`) di komponen fitur.
- Hardcoded positioning (koordinat layar, top/left/right/bottom tetap).
- Manual scroll correction, `setInterval`, timeout, rAF loop positioning.
- Menggeser panel secara independen agar tetap terlihat.
- Menambahkan workaround positioning lokal di halaman.
- Mengubah perilaku positioning yang sudah lulus Golden Reference tanpa
  regression test dan alasan teknis tertulis.

## 13. Bukti verifikasi (2026-12-01, Chromium)

Top Navigation (Golden Reference): gap 8.00, Δright 0, side konstan, visible
sepanjang scroll (tabel §1).

Tanggal Lahir (USER → Akun → Data Saya), 1440×800, 20px/step:

| Scroll | Side | Visible | Tinggi | Gap | dx |
| --- | --- | --- | --- | --- | --- |
| 20 | top | ya | 364 | 7.95 | 0 |
| 80 | top | ya | 364 | 7.95 | 0 |
| 120 | top | ya | 364 | 7.95 | 0 |
| 140 | top | tidak | 354 | 8 | 0 |
| 200 | top | tidak | 294 | 8 | 0 |
| 320 | top | tidak | 174 | 8 | 0 |

Panel tidak pernah berpindah sisi, jarak relatif konstan, dan disembunyikan
tepat ketika ruang di sisi penempatan tidak lagi cukup untuk panel utuh.

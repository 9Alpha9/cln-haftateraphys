---
title: Hafta Fisioterapi UI Guidelines
version: 0.3.0
last_updated: 2026-08-12
---

# UI/UX Guidelines

## 1. Product feel

Target visual direction:

- professional;
- calm;
- modern;
- approachable;
- clinical without feeling cold;
- clear and trustworthy;
- high readability.

Do not make the dashboard look like a generic analytics SaaS if it harms clinical usability.

## 2. Canonical design sources

Before implementing UI, read:

1. `docs/DESIGN-REFERENCES.md`;
2. `docs/DESIGN-SYSTEM.md`;
3. `docs/MOBILE-FIRST-STRATEGY.md`.

Visual assets live in `assets/design-references/`.

The original layout reference is inspiration only. The Hafta landing direction and the Markdown design system define the approved implementation direction. Placeholder copy/data inside reference images are not production facts.

## 3. Design system tooling

Use:

- Tailwind CSS;
- shadcn/ui primitives;
- Lucide icons;
- Taste Skill as quality-review guardrail;
- design tokens via CSS variables.

Do not fork shadcn components unnecessarily. Extend through local component wrappers when domain behavior is repeated.

## 4. Taste Skill usage

Taste Skill should improve:

- hierarchy;
- spacing;
- typography;
- composition;
- motion restraint;
- perceived polish.

Taste Skill must not override:

- accessibility;
- security states;
- form clarity;
- content accuracy;
- clinical workflow.

## 4A. Color discipline

- Primary accent is **Hafta Orange 300 (`#FF951C`)**; use it for CTA, active navigation, and focal accents.
- Keep a maximum of four dominant colors per screen: charcoal, Hafta Orange 300, stone/neutral, and white.
- Green/red/amber are semantic status colors only, not decoration.
- Preserve existing icon colors inside icon surfaces; do not recolor icons merely to match the CTA orange.
- Do not use decorative dots, gradient blur orbs, or generic accent lines purely as filler.

## 5. Landing page structure

Recommended order:

1. Header
2. Hero
3. Trust/service context
4. Services/conditions
5. How therapy works
6. About
7. Therapist
8. Patient portal preview
9. Education
10. Recovery story/testimonial with consent
11. FAQ
12. Location/contact
13. Final CTA
14. Footer + privacy links

## 6. Dashboard shell

Mobile first:

- collapsible/sheet navigation;
- prioritize tasks, not dense metrics;
- forms stay usable without horizontal overflow;
- no hover-only actions;
- pass Mobile Gate before desktop layout work.

Desktop enhancement:

- persistent/compact sidebar;
- topbar with page context and account controls;
- content area with max-width rules based on screen/feature;
- breadcrumbs for deep patient routes.

## 7. Patient profile UX

Avoid showing all sensitive data at once if not needed.

Recommended tabs/sections:

- Overview
- Intake
- Assessment
- Treatment Plan
- Sessions
- History
- Documents

Tabs visible according to permission.

## 8. Clinical forms

Long forms:

- group related fields;
- use clear section headers;
- autosave draft only if implementation is reliable and privacy-reviewed;
- show unsaved state;
- warn before leaving with changes;
- explicit Finalize button separate from Save Draft;
- finalization confirmation describes permanence/amendment behavior.

## 9. Status design

Do not communicate status only with color.

Use text + icon/badge.

Example:

- Draft
- Submitted
- Under Review
- Finalized
- Amended
- Completed

## 10. Tables

Patient table should prioritize:

- name/identifier needed for workflow;
- case status;
- assigned therapist;
- latest activity;
- safe actions.

Do not show complaint details, DOB, phone, or other sensitive fields in list view unless operationally required.

## 11. Empty states

Every major list should define:

- first-use empty state;
- no-search-results state;
- permission-limited state if appropriate.

## 12. Error states

Use distinct handling:

- validation error;
- network/server error;
- unauthorized;
- forbidden;
- not found;
- record finalized/conflict.

Do not leak sensitive details in errors.

Presentasi dan recovery error mengikuti `docs/ERROR-SYSTEM.md`:

- satu shared `ErrorState` + ilustrasi semantik, tanpa ErrorState per role;
- open layout, maksimal satu primary action;
- dashboard mempertahankan sidebar/topbar; error layout dashboard memakai
  fallback dashboard-aware, bukan landing page;
- referensi insiden hanya untuk 500 dan tidak memuat data pasien.

## 13. Confirmation dialogs

Mandatory for high-impact actions:

- finalize assessment/session;
- role change;
- account suspension;
- archive;
- export;
- revoke consent where consequences need explanation.

Confirmation copy must describe effect, not generic "Are you sure?" only.

## 14. Motion

Use motion sparingly.

- subtle page/section transitions acceptable;
- avoid animation on clinical data that delays reading;
- respect `prefers-reduced-motion`;
- no excessive parallax in patient dashboard.

## 14A. Floating overlay (dropdown, select, popover, kalender)

Fondasi resmi: **shadcn/ui varian Base UI** (`@base-ui/react`). Satu pintu untuk
semua panel mengambang; jangan membuat popup/menu/select sendiri.

- Dropdown aksi/navigasi WAJIB memakai `components/ui/dropdown-menu.tsx`
  (`Menu.Root` → `Trigger` → `Portal` → `Positioner` → `Popup`).
  Dilarang mengimpor `@base-ui/react/menu` / `@radix-ui/react-dropdown-menu`
  langsung di komponen fitur, dan dilarang menyimpan dropdown duplikat.
- Pemilihan nilai form memakai `components/ui/app-select.tsx` yang dibangun di
  atas `components/ui/select.tsx` (`@base-ui/react/select`, varian resmi).
  Default `alignItemWithTrigger={false}` agar panel berada di luar trigger.
  `name`/`value`/`defaultValue`/`required`/`disabled` tetap ditangani engine.
- Popover/kalender memakai `components/ui/popover.tsx` (Base UI `Popover`).
  `components/ui/date-picker.tsx` tetap satu-satunya date picker global
  (Popover → konten kalender HAFTA).
- Trigger Base UI memakai `render={<element />}` (bukan `asChild` Radix).
  Item menu memakai `onClick` (bukan `onSelect` Radix). State CSS Base UI:
  `data-open`/`data-closed`, `data-popup-open`, `data-checked`, `data-disabled`,
  `data-anchor-hidden`.
- Positioning terpusat di `components/ui/overlay-positioning.ts`:
  - `resolvePreferredSide()` memilih sisi sekali dari geometri anchor aktual;
  - `OVERLAY_COLLISION_AVOIDANCE` (`side: 'none'`, `align: 'shift'`,
    `fallbackAxisSide: 'none'`) mengunci sisi agar panel tidak flip saat scroll,
    sambil tetap mengaktifkan `size()` Base UI (`--available-height`);
  - `useOverlayRoom()` menyembunyikan panel saat ruang tidak lagi cukup
    (mencegah panel mengecil jadi sliver / tertinggal);
  - `data-anchor-hidden` (Base UI) menyembunyikan panel saat anchor tidak tampak.
- Panel di-portal; jangan memberi `transform`/`transition-all` pada Positioner.
  Animasi hanya opacity pada Popup (`data-open:fade-in-0`).
- Non-modal: membuka dropdown/select/popover tidak mengunci scroll halaman
  (`modal={false}` untuk Menu).
- Layer otomatis: trigger di dalam drawer/dialog/modal/sheet
  (`data-overlay-surface`) menaikkan panel ke `OVERLAY_Z_INDEX.insideOverlay`.
  Untuk overlay baru, tambahkan `data-overlay-surface` pada panelnya.
- Verifikasi manual sebelum merge (wajib): buka panel, scroll perlahan + cepat +
  balik arah, panel harus tetap menempel dengan jarak konstan, sisi tidak
  berubah, tidak ada jitter, dan panel hilang rapi saat ruang habis.

## 15. Accessibility

- native labels;
- keyboard navigation;
- visible focus;
- sufficiently large touch targets;
- correct heading order;
- dialogs trap/restore focus correctly;
- accessible tables/forms;
- error summary for long forms where useful.

## 16. Component naming examples

Good:

- `PatientStatusBadge`
- `PatientOverviewCard`
- `AssessmentDraftForm`
- `FinalizeAssessmentDialog`
- `TherapySessionTimeline`

Avoid:

- `Card2`
- `NewComponent`
- `DashboardBox`
- one massive `PatientPageClient.tsx`.

## 17. Design review checklist

Before marking UI complete:

- hierarchy clear?
- user knows primary action?
- Mobile Gate passed before desktop enhancement?
- mobile usable at 320/360/390/430?
- keyboard usable?
- loading/empty/error covered?
- sensitive data minimized?
- permission-hidden actions also protected server-side?
- duplicate component avoided?
- desktop enhancement preserves mobile content hierarchy?
- visual result matches `docs/DESIGN-SYSTEM.md` and approved Hafta reference?
- Taste Skill applied without sacrificing clarity?

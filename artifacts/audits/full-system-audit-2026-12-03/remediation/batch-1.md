# Remediation Batch 1 — 2026-12-04

Scope: code-only fixes that do not require a database migration, infrastructure vendor decision, auth-policy change, or feature removal.

## Implemented

| Finding | Status | Change |
|---|---|---|
| A11Y-001 | Resolved | `components/ui/label.tsx` now renders `<label>` and forwards `htmlFor`; three label usages without association fixed. Axe login/settings = 0 violations. |
| A11Y-002 | Resolved | Search inputs on patients/progress have `aria-label`; clear buttons use 44px hit area. |
| A11Y-003 | Resolved | Patient progress metric tabs replaced by a `role="group"` button set with `aria-pressed`; 44px height, contrast token `--hafta-700`. Axe no longer reports tab ARIA/contrast violations. |
| A11Y-004 | Resolved | Driver.js no longer leaves `aria-haspopup`/`aria-expanded`/`aria-controls` on the page header. Verified while tour active. |
| UX-001 | Resolved (behavior) | Auto-tour is limited to one per browser session per account; other page tours remain available via menu. Verified on dashboard → exercises. |
| UX-004 | Resolved | Login shows distinct rate-limit message on 429. Verified after 16 failed attempts. |
| DATA-003 | Mitigated | Consent + intake consent flags are written in one `db.batch` (transactional batch). Write path not executed on real patient data. |
| RESP-001 | Mitigated | Audit log mobile gets explicit “geser tabel” hint and labelled focusable scroll region. |
| A11Y-005 | Partial | Tabs (44px), pagination (44px), search clear (44px hit area) fixed. Some filter/detail/icon controls remain 40px. |
| INFRA-003 | Resolved (docs) | `PUBLIC_APP_HOST` documented in `.env.example`. |
| TEST-001 | Partial | Lint clean (0 problems), vendor ignore, notification-bell effect fixed, CI lint gate enabled. E2E remain outside CI because DB/auth is required. |

## Verification

- `pnpm typecheck` — PASS.
- `pnpm build` — PASS.
- `pnpm test` — 159/159 PASS.
- `pnpm test:e2e:errors` — 8/8 PASS.
- `pnpm test:e2e:overlays` — 4/4 PASS.
- `pnpm test:e2e:forms` — 5/5 PASS (after rate-limit window reset).
- Axe: login 0; settings 0; patient dashboard only `definition-list`/`dlitem` (8 nodes, P3) remaining.
- `pnpm lint`: PASS (0 problems). Vendor `public/pdfjs/**` di-ignore; notification-bell prop sync diperbaiki. CI sekarang menjalankan lint (TEST-001 partial).

## Not included — requires approval

- **Migrations**: booking exclusion constraint (DATA-001), amendment partial unique index (DATA-002), `rescheduled_from_id` FK (DATA-005).
- **Auth policy**: MFA enforcement (SEC-001), email-verification enforcement (SEC-002).
- **Operations**: backup/restore/retention (INFRA-001), monitoring/health (INFRA-002).
- **Product**: disable/remove `/therapy-analysis` (GAP-001) or label as demo.
- **Security process**: git history cleanup/rotation for dummy session cookies (PRIV-002).
- **Dependencies**: remove unused packages, pin `next`, remove stale `package-lock.json` (ARCH-001).
- **Design polish**: token/typography consolidation (UI-001/002), remaining 40px controls.

## Risk

Label change is global; E2E forms/overlays + axe passed. Tour behavior changed only for auto-start; explicit tour remains. Consent batch changes write timing but not payload.

# Changelog

## Unreleased — remediation batches 1–3 (2026-12-04)

### Fixed

- Global `Label` now renders a real `<label>` and forwards `htmlFor`, restoring
  programmatic form-label association (A11Y-001).
- Patient progress tabs replaced with an accessible segmented button group
  (`aria-pressed`) and 44px targets; tab contrast/ARIA violations removed
  (A11Y-003, A11Y-005 partial).
- Product tour no longer leaves invalid `aria-expanded`/`aria-haspopup`/
  `aria-controls` on the page header, and auto-start runs at most once per
  browser session (A11Y-004, UX-001).
- Patient/progress search inputs now have accessible names; clear buttons use
  a 44px hit area (A11Y-002, A11Y-005 partial).
- Login rate limit (429) now shows a distinct “too many attempts” message
  instead of incorrect-credentials copy (UX-004).
- Consent + intake consent flags are written in one batch/transaction
  (DATA-003).
- Audit log table mobile now has an explicit horizontal-scroll hint and a
  focusable labelled region (RESP-001).
- Pagination controls are 44px on mobile (A11Y-005 partial).
- `.env.example` documents `PUBLIC_APP_HOST` (INFRA-003).
- Notification bell prop sync uses render-adjust instead of a cascading effect.
- ESLint ignores the vendored PDF.js bundle and CI now runs `pnpm lint`.

### Verified

- `pnpm typecheck`, `pnpm lint` (0 problems), `pnpm build`, 167 unit tests.
- `pnpm test:e2e:errors` 8/8, `pnpm test:e2e:overlays` 4/4,
  `pnpm test:e2e:forms` 5/5.
- Axe: login, settings, and patient dashboard 0 violations.

### Database migrations (applied to development Neon)

- `0037_data_integrity_constraints.sql`: FK `appointments.rescheduled_from_id`
  (ON DELETE SET NULL) and partial unique index for one active amendment.
- `0038_appointments_no_overlap.sql`: `btree_gist` exclusion constraint
  preventing overlapping SCHEDULED/CONFIRMED appointments per therapist/date.
- Application actions now convert DB exclusion/unique violations into clear
  conflict messages.
- `/therapy-analysis` returns 404 in production (prototype with dummy data).

### Batch 3 — security, health, dependency, docs

- Production-only MFA enforcement for ADMIN/SUPER_ADMIN across pages, server
  actions, and API (`lib/auth/mfa.ts`, `requireSession`); profile remains available
  for enrolment.
- Production-only email-verification policy for sensitive mutations, document
  downloads, PDF, and print (`lib/auth/email-verification.ts`).
- `GET /api/health` readiness probe (DB check, no user data).
- `docs/OPERATIONS.md` backup/restore/retention/monitoring/incident runbook.
- Removed unused `jspdf`, `html2canvas`, `@radix-ui/react-slot`; deleted stale
  `package-lock.json`; pinned Next.js `16.3.0`.
- Patient dashboard definition-list semantics fixed; H1 weight aligned.
- `@base-ui/react` 1.9.0 and `drizzle-kit` 0.31.11 to satisfy peer compatibility;
  overlay/form E2E pass.
- 257 dummy sessions revoked after evidence cookie exposure.
- Full lint now 0 problems; CI lint gate enabled.

### Still requires environment access / owner decision

- Run migrations and enable backup/retention/monitoring on **production**
  (development already migrated; production needs backup + `btree_gist` permission).
- Git history rewrite for old dummy session-cookie evidence (PRIV-002); sessions
  are already revoked.
- Remaining P3 polish: hardcoded hex/token consolidation and some 40px controls.
- Production policy confirmation for MFA/email-verification rollout.

See
`artifacts/audits/full-system-audit-2026-12-03/`.

## 0.3.0 — 2026-08-12

### Added

- `docs/DESIGN-REFERENCES.md`.
- `docs/DESIGN-SYSTEM.md`.
- `docs/MOBILE-FIRST-STRATEGY.md`.
- `START-DEVELOPMENT.md`.
- `assets/design-references/01-layout-reference.png`.
- `assets/design-references/02-hafta-landing-direction.png`.
- `assets/design-references/03-hafta-design-system-board.png`.

### Changed

- mobile-first is now a non-negotiable AI-agent rule;
- Mobile Gate must pass before desktop enhancement;
- design-system tokens are locked to the approved Hafta direction;
- landing-page task explicitly references the visual design files;
- page specifications now require design-system + mobile-first docs;
- execution tasks include responsive gates;
- Master PRD and Development Workflow now encode mobile → desktop order;
- `manifest.json` exposes design assets and responsive policy;
- `AI-CONTEXT-BUNDLE.md` regenerated for v0.3.0.

### Important

Visual mockups contain placeholder copy/data. They are not production content sources. Canonical content and security documentation remain authoritative.

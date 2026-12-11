# Remediation Batch 2 — 2026-12-04

## Implemented

| Finding | Status | Change |
|---|---|---|
| DATA-001 | Resolved at DB layer | Migration `0038_appointments_no_overlap.sql`: `btree_gist` exclusion constraint on therapist + date + minutes range for SCHEDULED/CONFIRMED. DB duplicate insert rejected `23P01`; zero test rows left. Application maps `23P01` to a clear conflict message. |
| DATA-002 | Resolved | Migration `0037_data_integrity_constraints.sql`: partial unique index `therapy_progress_one_active_amendment_idx` on `amended_from_id WHERE superseded_at IS NULL AND amended_from_id IS NOT NULL`. App maps `23505` to “Sudah ada amandemen aktif”. |
| DATA-005 | Resolved | FK `appointments_rescheduled_from_id_appointments_id_fk` with `ON DELETE SET NULL`. |
| GAP-001 | Mitigated | `/therapy-analysis` returns 404 in production; remains available in development for prototype work. |

## Preflight

- 0 overlapping active appointments.
- 0 duplicate active amendments.
- 0 orphan `rescheduled_from_id`.
- 0 invalid `start_time`.
- 0 zero/negative duration.

## Applied & verified

- `drizzle-kit migrate` — applied successfully (both migrations in one transaction).
- `drizzle-kit check` — “Everything's fine”.
- Constraint definitions verified via `pg_constraint` / `pg_indexes`.
- Duplicate overlap insert in a CTE rejected with `23P01`; no leftover rows.
- Production build `next start` on localhost: `/therapy-analysis` = 404, `/` and `/login` = 200.
- Typecheck, lint, production build, unit tests pass.

## Notes / residual

- **Production DB**: `btree_gist` must be creatable/available in the production Neon project. The migration uses `CREATE EXTENSION IF NOT EXISTS btree_gist`; verify before deploy.
- **Write-path UI**: the new conflict messages are exercised by DB constraint tests; full booking UI concurrency test still recommended.
- **Not included**: MFA/email verification enforcement, backup/restore, monitoring/health, dependency cleanup, remaining touch targets/token/typography.
- Audit PDFs remain the pre-remediation snapshot; this file is the remediation record.

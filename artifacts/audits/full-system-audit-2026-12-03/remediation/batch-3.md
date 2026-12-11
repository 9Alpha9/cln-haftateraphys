# Remediation Batch 3 — 2026-12-04

## Implemented

| Area | Finding | Change |
|---|---|---|
| MFA | SEC-001 | Production-only enforcement centralized in `requireSession`: ADMIN/SUPER_ADMIN without TOTP are redirected to profile for pages, and receive 403 for server actions/API. Profile is exempt for enrolment. Verified: admin `/dashboard` 307, `/api/notifications` 403. |
| Email verification | SEC-002 (partial) | Production-only policy in `requireSession`: unverified accounts can read dashboard but server actions, document downloads, PDF, and print require verified email. Profile remains available for verification. Verified: user `/dashboard` 200, document API 403, print 307 profile, PDF 403. |
| Health | INFRA-002 (partial) | `GET /api/health` checks DB and returns 200/503 without user data or secrets. |
| Operations | INFRA-001/002 (documentation) | `docs/OPERATIONS.md`: RPO/RTO, backup/restore drill, retention decisions, monitoring/alert requirements, incident and session-evidence hygiene. |
| Dependencies | ARCH-001 | Removed unused `jspdf`, `html2canvas`, `@radix-ui/react-slot`; removed stale `package-lock.json`; pinned `next` and `eslint-config-next` to `16.3.0`. `shadcn` retained at `4.16.2` because `app/globals.css` imports its Tailwind CSS. |
| A11y | A11Y-003/005, P3 | Patient dashboard definition-list semantics fixed; H1 weight aligned to 700; dashboard axe now 0 violations. |
| Quality gate | TEST-001 | Full `pnpm lint` = 0 problems; CI lint gate enabled. |

## Verification

- `pnpm typecheck` — PASS
- `pnpm lint` — PASS (0)
- `pnpm test` — 167/167 PASS (19 files)
- `pnpm build` — PASS
- `pnpm test:e2e:errors` — 8/8 PASS
- `pnpm test:e2e:forms` — 5/5 PASS
- `pnpm test:e2e:overlays` — 4/4 PASS
- Axe: `/login` 0, `/dashboard` 0
- Production start: `/api/health` 200; ADMIN without MFA `/dashboard` → 307 profile; profile 200; `/therapy-analysis` 404
- `drizzle-kit check` — PASS
- DB booking overlap test rejected `23P01`, no leftover rows

## Residual / requires infrastructure or product decision

- **Production migration**: development DB already migrated; production requires backup + `CREATE EXTENSION btree_gist` permission + owner approval.
- **MFA/email verification**: implemented production-only; confirm policy with owner before enabling production.
- **Backup/monitoring activation**: runbook prepared; Neon/R2/alert credentials and vendor choice not available to this session.
- **Dependency peers**: upgraded `@base-ui/react` 1.9.0 and `drizzle-kit` 0.31.11; overlay/form E2E pass.
- **PRIV-002**: 257 dummy sessions revoked; git history still contains old cookie files and requires owner-approved history rewrite.
- **Remaining P3**: 466 hardcoded hex/68 files; some 40px controls; mobile audit table scroll affordance already mitigated.

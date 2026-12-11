# Hafta Full System Audit — 2026-12-04

Baseline: `develop` @ `2eaf40a8745d` — working tree bersih saat audit dimulai.

**Findings:** 1 P0 · 5 P1 · 14 P2 · 16 P3 (36 total, 33 confirmed, 3 perlu verifikasi).

**Production readiness: NOT READY.** Blocker utama: backup/restore/retensi belum terbukti, prototype klinis mock masih dapat diakses, MFA belum wajib, label form global rusak, booking race, observability belum ada.

## Reports

Total 133 halaman PDF.
- [00-executive-summary.pdf](reports/00-executive-summary.pdf) — 5 hlm, 0.34 MB
- [01-ui-ux-design-system.pdf](reports/01-ui-ux-design-system.pdf) — 17 hlm, 5.24 MB
- [02-responsive-accessibility-animation.pdf](reports/02-responsive-accessibility-animation.pdf) — 13 hlm, 1.39 MB
- [03-functional-business-logic.pdf](reports/03-functional-business-logic.pdf) — 10 hlm, 0.42 MB
- [04-bug-regression.pdf](reports/04-bug-regression.pdf) — 8 hlm, 0.69 MB
- [05-security-privacy-data-integrity.pdf](reports/05-security-privacy-data-integrity.pdf) — 9 hlm, 0.42 MB
- [06-performance-reliability.pdf](reports/06-performance-reliability.pdf) — 6 hlm, 0.38 MB
- [07-architecture-code-quality-dependencies.pdf](reports/07-architecture-code-quality-dependencies.pdf) — 7 hlm, 0.41 MB
- [08-infrastructure-testing-readiness.pdf](reports/08-infrastructure-testing-readiness.pdf) — 8 hlm, 0.41 MB
- [09-feature-completeness.pdf](reports/09-feature-completeness.pdf) — 9 hlm, 0.41 MB
- [10-remediation-roadmap.pdf](reports/10-remediation-roadmap.pdf) — 6 hlm, 0.36 MB
- [11-visual-atlas.pdf](reports/11-visual-atlas.pdf) — 30 hlm, 12.02 MB
- [master-audit-report.pdf](reports/master-audit-report.pdf) — 5 hlm, 0.34 MB
- [12-remediation-report.pdf](reports/12-remediation-report.pdf) — remediation batch 1–3

## Data & inventories

- [findings/findings.json](findings/findings.json) · [findings/findings.csv](findings/findings.csv)
- [inventories/routes.json](inventories/routes.json) · [inventories/roles.json](inventories/roles.json) · [inventories/features.json](inventories/features.json) · [inventories/components.json](inventories/components.json)
- [backlog/remediation-backlog.csv](backlog/remediation-backlog.csv) · [backlog/remediation-backlog.json](backlog/remediation-backlog.json)
- [manifest.json](manifest.json)

## Evidence

- Screenshot original: 194 file
- Annotated: 14 file
- [evidence/visual-audit.json](evidence/visual-audit.json) · [a11y-detail.json](evidence/a11y-detail.json) · [performance/page-metrics-raw.json](evidence/performance/page-metrics-raw.json) · [responsive-sweep.json](evidence/responsive-sweep.json)
- [evidence/tests/summary.md](evidence/tests/summary.md) · [evidence/console/runtime-notes.md](evidence/console/runtime-notes.md) · [evidence/network/notes.md](evidence/network/notes.md) · [evidence/architecture/overview.md](evidence/architecture/overview.md)

## Remediation

- [Batch 1 (2026-12-04)](remediation/batch-1.md) — a11y form/tabs/tour, rate-limit UX, consent batch, mobile audit hint, lint gate.
- [Batch 2 (2026-12-04)](remediation/batch-2.md) — booking exclusion constraint, amendment unique index, reschedule FK, prototype production gate.
- [Batch 3 (2026-12-04)](remediation/batch-3.md) — MFA production gate, health endpoint, operations runbook, dependency cleanup, a11y/lint gate.

## Limitations

- Write/mutation flows NOT TESTED (audit-only).
- Firefox/WebKit/Safari nyata NOT TESTED.
- Dependency CVE NOT TESTED (no local advisory DB; no external inventory sharing).
- 500 error boundaries use prior committed QA evidence; not re-injected.
- Performance is local production build, not production RUM.
- Backup/restore & production config cannot be verified locally.

Laporan ini tidak menyatakan kepatuhan hukum. Data yang ditampilkan adalah akun dummy.

# Arsitektur — ringkasan audit

```text
Browser (React 19, App Router)
   │
   ▼
proxy.ts  ── CSP nonce · rate limit auth (Neon) · maintenance rewrite · host routing
   │
   ▼
app/ (Server Components + Client Components)
   ├─ app/(auth)         AuthShell + form client components
   ├─ app/dashboard      layout: requireSession + role nav + notifications + nav counts
   ├─ app/api/*          auth, cron, documents, notifications, stats, avatar, reviews, regions
   └─ error boundaries   error.tsx · dashboard/error.tsx · (auth)/error.tsx · global-error.tsx
   │
   ├─ server/actions     mutasi + Zod + audit
   ├─ server/queries     scope objektif + Drizzle
   ├─ lib/permissions    role matrix + route rules + authorize()
   ├─ db/schema          Drizzle schema (25 tabel, 44 FK)
   └─ lib/storage/r2     dokumen privat (R2)
        │
        ▼
Neon PostgreSQL (drizzle-orm/neon-http) — driver HTTP, tidak ada interactive transaction
```

## Observasi

- Pemisahan `app` / `components` / `server` / `db` / `lib` konsisten.
- Authorization objektif berada di query layer (`requireSession` + scope), bukan hanya UI.
- `db.batch` dipakai pada beberapa alur; tidak ada `db.transaction()` karena driver HTTP.
- Invariant jadwal dan amandemen belum ditegakkan database.
- Observability hanya console; tidak ada health/monitoring.
- Dua engine animasi (`motion`, `framer-motion`) dan 8 UI primitive tidak terpakai.
- `app/therapy-analysis` adalah prototype mock di luar arsitektur produk.

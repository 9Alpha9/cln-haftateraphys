# Network / API evidence

- `http-status.json`: 151 request halaman × role; 150 status 200 + 1 redirect (307 `/therapy-analysis` anonim → `/login`).
- `api-security.json`: API tanpa sesi → 401 (notifications/stats/avatar/cron); reviews/regions → 200 publik.
- `idor-live.json`: dokumen sendiri visible 200; hidden 403; dokumen pasien lain 403 untuk USER; ADMIN 200; STAFF 403; PDF rekam sendiri 200; rekam pasien lain 404.
- `link-check.json`: 14 link internal publik, 0 broken.
- Rate limit auth: 15/menit per IP; 429 dengan Retry-After teramati.
- Cron reminder tanpa bearer → 401.

Catatan: status HTTP harus dibaca terpisah dari UI; dashboard 404/500 dapat `200` karena streaming.

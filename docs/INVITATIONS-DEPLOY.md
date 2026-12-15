# Panduan Deploy Platform Undangan Digital

Platform undangan digital multi-template berjalan di atas **React Router v7 (SSR)** pada frontend Node.js dan layanan API **Bun + Hono + Sequelize (PostgreSQL)** di folder `backend/`.

## 1. Environment Variables
Salin `.env.example` ke `.env` dan isi variabel berikut:
- `API_URL` / `API_BASE_URL`: URL base layanan `/backend` (contoh: `http://127.0.0.1:4000`). Jika kosong, frontend otomatis menggunakan seeded in-memory store.
- `VITE_QUERY_SECRET`: Secret acak untuk enkripsi token query `?q=` pada dashboard (wajib diisi di produksi).
- `R2_PUBLIC_BASE_URL`: Base URL publik bucket Cloudflare R2 / S3-compatible untuk upload gambar & musik (`/api/invitations/upload`).

Pada `/backend/.env`:
- `DATABASE_URL` atau `PGHOST`/`PGPORT`/`PGDATABASE`/`PGUSER`/`PGPASSWORD` untuk PostgreSQL.

## 2. Migrasi Database PostgreSQL
Jalankan SQL schema undangan di PostgreSQL sebelum menyalakan backend:
```bash
psql "$DATABASE_URL" -f backend/sql/002_invitations_schema.sql
```
File ini membuat tabel `invitations`, `invitation_rsvps`, dan `invitation_wishes` beserta data seed `anisa-fajar`.

## 3. Verifikasi, Build, & Menjalankan Produksi
Jalankan dari root repository:
```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```
Server SSR React Router v7 akan mendengarkan pada `0.0.0.0:3000`.

## 4. Ringkasan Endpoint Publik & Dashboard
- Landing platform: `/invitations`
- Katalog template: `/templates`
- Dashboard klien & editor: `/invitations/dashboard` dan `/invitations/dashboard/:id`
- Undangan publik SSR: `/u/:slug?to=NamaTamu`
- Resource routes: `/u/:slug/rsvp`, `/u/:slug/wishes`, `/u/:slug/og`, `/api/invitations/upload`

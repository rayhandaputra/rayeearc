# Routes Index (`app/routes/ARC.md`)

> **Aturan Wajib untuk AI Agent & Developer:**
> Semua file route memakai `createPage<TData>` + `UI.xxx` (tanpa tag HTML/JSX atau CSS).

## Glow UI (`/glow*`)
| Route File | URL | Deskripsi |
|---|---|---|
| `glow.ts` | `/glow` (layout) | Shell utama Glow (`GlowShell`) + `<Outlet />` |
| `glow._index.ts` | `/glow` | Tab **Today** (Hero, WeekStrip, CategoryRow, Schedule, Trackers, RightRail) |
| `glow.work.ts` | `/glow/work` | Tab **Work** |
| `glow.calendar.ts` | `/glow/calendar` | Tab **Calendar** |
| `glow.groceries.ts` | `/glow/groceries` | Tab **Groceries** |
| `glow.self-care.ts` | `/glow/self-care` | Tab **Self-care** |
| `glow.fitness.ts` | `/glow/fitness` | Tab **Fitness** |
| `glow.notebook.ts` | `/glow/notebook` | Tab **Notebook** |
| `glow.money.ts` | `/glow/money` | Tab **Money** |
| `api.glow.$.ts` | `/api/glow/*` | Proxy endpoint ke backend Glow |

## ERP Workspace (`/erp*`) — Terisolasi
| Route File | URL | Deskripsi |
|---|---|---|
| `erp.ts` | `/erp` (layout) | Shell ERP (`ErpShell`: icon rail + sidebar + topbar) |
| `erp._index.ts` | `/erp` | Manajemen Member (KPI strip + filter + tabel) |

## System Settings
| Route File | URL | Deskripsi |
|---|---|---|
| `settings.ts` | `/settings` | Pusat pengaturan & Workspace Switcher |

## Classic UI
| Route File | URL | Deskripsi |
|---|---|---|
| `_index.ts` | `/` | Entry root |
| `classic.ts` | `/classic` | Overview Classic HUD |
| `work.ts` | `/work` | Work Classic HUD |
| `worship.ts` | `/worship` | Worship Classic HUD |
| `finance.ts` | `/finance` | Finance Classic HUD |
| `trading.ts` | `/trading` | Trading Classic HUD |
| `orders.ts` | `/orders` | Orders Classic HUD |

## Digital Wedding Invitation
| Route File | URL | Deskripsi |
|---|---|---|
| `u.$slug.ts` | `/u/:slug` | Halaman undangan pernikahan digital publik (SSR, `?to=NamaTamu`) |
| `u.$slug.og.ts` | `/u/:slug/og` | Resource route SVG OpenGraph preview card untuk WhatsApp/sosial |
| `u.$slug.rsvp.ts` | `/u/:slug/rsvp` | Resource route `POST` konfirmasi RSVP (Zod + honeypot + rate limit) |
| `u.$slug.wishes.ts` | `/u/:slug/wishes` | Resource route `GET`/`POST` ucapan & doa tamu |
| `templates.ts` | `/templates` | Katalog template undangan & pratinjau |
| `invitations._index.ts` | `/invitations` | Landing platform undangan digital |
| `invitations.dashboard._index.ts` | `/invitations/dashboard` | Dashboard daftar undangan klien (RBAC + filter `q` terenkripsi) |
| `invitations.dashboard.$id.ts` | `/invitations/dashboard/:id` | Editor undangan klien + live preview template |
| `api.invitations.upload.ts` | `/api/invitations/upload` | Resource route presigned upload gambar (R2/S3 interface) |

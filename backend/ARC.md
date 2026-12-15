# Backend Architecture Index (`backend/ARC.md`)

> **Aturan Wajib untuk AI Agent & Developer:**
> Backend menggunakan **Feature/Module-Based Architecture** (`backend/apps/modules/<fitur>/`). Tiap modul memiliki `routes.ts`, `handler.ts`, `service.ts`, `model.ts`, dan `constant.ts`.

## Core (`backend/apps/core/`)
| Folder / File | Kegunaan |
|---|---|
| `core/database/` | Koneksi & helper database |
| `core/middlewares/` | Middleware global (auth, logging, error handling) |
| `core/index.ts` | Entry registrasi core |

## Modules (`backend/apps/modules/`)
| Modul | Endpoint / Fitur |
|---|---|
| `glow-today` | Schedule, trackers, habits, reminders, water/mood/energy, preferences (`locale`, `isDark`) |
| `glow-work` | Tasks, priorities, dan status pekerjaan Glow |
| `glow-calendar` | Events & highlights kalender Glow |
| `glow-groceries` | Daftar belanja & meal plan mingguan |
| `glow-self-care` | Rutinitas perawatan diri & daftar produk |
| `glow-fitness` | Log latihan & catatan kebugaran |
| `glow-notebook` | Halaman catatan, kategori, & konten |
| `glow-money` | Budget, bills, income, & expenses |
| `invitations` | Undangan pernikahan digital, RSVP, & ucapan (PostgreSQL + Sequelize) |
| `system` | Health check & utilitas sistem |

# Frontend Modules Index (`app/modules/ARC.md`)

> **Aturan Wajib untuk AI Agent & Developer:**
> Baca file ini **sebelum** membuat modul, constant, atau helper API baru. Tiap modul berisi `constant.ts`, `server.ts`, dan `sections.ts` (serta sub-file spesifik modul).

| Modul | Tanggung Jawab | File Utama |
|---|---|---|
| `glow` | Orkestrasi Glow Routine Tracker (Today, Work, Calendar, Groceries, Self-care, Fitness, Notebook, Money), i18n (`EN ⇄ ID`), & API client | `constant.ts`, `server.ts`, `sections.ts`, `api.ts`, `i18n.ts`, `i18n.check.ts` |
| `erp` | Workspace ERP terisolasi (Manajemen Member, KPI, filter, tabel) | `constant.ts`, `server.ts`, `sections.ts` |
| `settings` | Pengaturan sistem & Workspace Switcher (`/settings`) | `constant.ts`, `server.ts`, `sections.ts` |
| `dashboard` | Overview Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |
| `work` | Modul Work Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |
| `worship` | Modul Worship Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |
| `finance` | Modul Finance Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |
| `trading` | Modul Trading Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |
| `order` | Modul Orders Classic HUD | `constant.ts`, `server.ts`, `sections.ts` |

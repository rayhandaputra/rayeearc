# Component & Feature Index (`app/components/ARC.md`)

> **Aturan Wajib untuk AI Agent & Developer:**
> Baca file ini **sebelum** membuat komponen, blok, atau hook baru. Gunakan yang sudah ada (reuse first) agar tidak terjadi duplikasi. Update file ini setiap kali menambah komponen/blok baru.

---

## 1. Core (`app/components/core/`)
UI primitives & layout shell generik. Import via `import * as Core from '~/components/core'`.

| Blok / Komponen | Kegunaan | Path |
|---|---|---|
| `Core.Layout` | Shell halaman standar + breadcrumb | `core/blocks/layout.ts` |
| `Core.Page` | Shell halaman dengan slot `.header()` & `.body()` + breadcrumb | `core/blocks/page.ts` |
| `Core.InvitationShell` | Wrapper mobile-first undangan dengan injeksi CSS variables `--inv-*` | `core/blocks/invitation-shell.ts` |
| `Core.HudShell` | Shell HUD (main stage + right rail + `SideNav`) | `core/blocks/hud-shell.ts` |
| `Core.Grid` | Grid layout 1 / 2 / 3 kolom | `core/blocks/grid.ts` |
| `Core.Card` | Kartu konten dengan header & action | `core/blocks/card.ts` |
| `Core.Table` | Tabel data generik | `core/blocks/table.ts` |
| `Core.Stat` | Kartu metrik tunggal | `core/blocks/stat.ts` |
| `Core.Form` | Form inline | `core/blocks/form.ts` |
| `Core.FormModal` | Modal dialog form + action | `core/blocks/form-modal.ts` |
| `Core.DataPanel` | Panel data dengan filter/list | `core/blocks/data-panel.ts` |
| `Core.ProgressList` | Daftar progress bar | `core/blocks/progress-list.ts` |
| `Core.Tabs` | Navigasi tab | `core/blocks/tabs.ts` |
| `Core.PageToolbar` | Toolbar judul halaman, view mode, back link | `core/blocks/page-toolbar.ts` |
| `Core.PromptBar` | Bar input prompt / quick command | `core/blocks/prompt-bar.ts` |
| `Core.Narrative` | Blok teks naratif | `core/blocks/narrative.ts` |
| `Core.StatusBar` | Bar status ringkas | `core/blocks/status-bar.ts` |
| `Core.Button` | Tombol reusable global (`primary`, `outline`, `nav`, `pill`, `icon`) | `core/ui/button.tsx` |
| `Core.Badge` | Badge / status pill reusable (`default`, `outline`, `success`, `danger`, `dot`) | `core/ui/badge.tsx` |
| `Core.Avatar` | Avatar inisial user + nama & role | `core/ui/avatar.tsx` |
| `Core.Divider` | Pemisah vertikal / horizontal | `core/ui/divider.tsx` |
| `Core.SearchInput` | Input pencarian dengan ikon kaca pembesar | `core/ui/search-input.tsx` |
| `Core.createErrorBoundary` | Factory `ErrorBoundary` per route `.ts` (403/404/410/500) | `core/blocks/route-error.ts` |
| `Core.RouteErrorView` | Tampilan halaman error route menggunakan CSS variables | `core/ui/route-error.tsx` |
| `Core.Custom` | Escape hatch untuk custom ReactNode | `core/blocks/custom.ts` |

---

## 2. Shared (`app/components/shared/`)
Blok bisnis lintas fitur (dipakai 2+ modul). Import via `import * as Shared from '~/components/shared'`.

| Blok | Kegunaan | Path |
|---|---|---|
| `Shared.StatStrip` | Deretan kartu statistik | `shared/blocks/stat-strip.ts` |
| `Shared.BriefCard` | Kartu ringkasan harian/keuangan | `shared/blocks/brief-card.ts` |
| `Shared.EntryChecklist` | Checklist interaktif dengan quick-add | `shared/blocks/entry-checklist.ts` |
| `Shared.QuickEntryBar` | Bar input cepat dengan tombol aksi | `shared/blocks/quick-entry-bar.ts` |
| `Shared.WaitingList` | Daftar item menunggu / antrean | `shared/blocks/waiting-list.ts` |
| `Shared.Pomodoro` | Timer fokus Pomodoro | `shared/blocks/pomodoro.ts` |

---

## 3. Features (`app/components/features/`)
Blok, UI, dan hook spesifik satu fitur (dilarang cross-import antar fitur).

### `features/glow/` (Glow Routine Tracker)
| Komponen / Hook | Kegunaan | Path |
|---|---|---|
| `GlowProvider` / `useGlowStore` | State global Glow + sinkronisasi API | `features/glow/ui/glow-context.tsx` |
| `useGlowI18n` | Hook terjemahan `EN ⇄ ID` (`t`, `formatDate`) | `features/glow/ui/glow-i18n.ts` |
| `GlowShell` | Shell utama Glow + top nav + locale/theme switch | `features/glow/ui/glow-shell.tsx` |
| `GlowHeroView` | Hero summary card + Zen Stone Cairn | `features/glow/ui/glow-hero.tsx` |
| `GlowWeekStripView` | Pemilih hari mingguan + progress ring | `features/glow/ui/glow-week-strip.tsx` |
| `GlowCategoryRowView` | Ringkasan Work, Fitness, Self-care | `features/glow/ui/glow-category-row.tsx` |
| `GlowScheduleView` | Jadwal harian interaktif | `features/glow/ui/glow-schedule.tsx` |
| `GlowTrackersView` | Trackers, Water droplets, Mood, Energy | `features/glow/ui/glow-trackers.tsx` |
| `GlowUpcomingView` / `GlowRemindersView` / `GlowHabitsView` | Right rail cards (Coming up, Reminders, Habits) | `features/glow/ui/glow-right-cards.tsx` |
| `GlowWorkView` | Tab Work | `features/glow/ui/glow-work.tsx` |
| `GlowCalendarView` | Tab Calendar | `features/glow/ui/glow-calendar.tsx` |
| `GlowGroceriesView` | Tab Groceries & meal plan | `features/glow/ui/glow-groceries.tsx` |
| `GlowSelfCareView` | Tab Self-care & produk | `features/glow/ui/glow-selfcare.tsx` |
| `GlowFitnessView` | Tab Fitness & log latihan | `features/glow/ui/glow-fitness.tsx` |
| `GlowNotebookView` | Tab Notebook (kertas bergaris + toolbar) | `features/glow/ui/glow-notebook.tsx` |
| `GlowMoneyView` | Tab Money (budget, bills, income, expenses) | `features/glow/ui/glow-money.tsx` |

### `features/invitation/` (Digital Wedding Invitation Engine)
| Blok / Komponen | Kegunaan | Path |
|---|---|---|
| `Inv.Cover` | Sampul undangan (`envelope`, `editorial`) + sapaan `?to=` + tombol buka | `features/invitation/blocks/cover.ts` |
| `Inv.Hero` | Header nama mempelai, tanggal acara, foto utama, & kutipan | `features/invitation/blocks/hero.ts` |
| `Inv.Couple` | Profil mempelai wanita & pria (`stacked`, `split`) | `features/invitation/blocks/couple.ts` |
| `Inv.Event` | Jadwal akad/resepsi + tautan Google Maps (`cards`, `timeline`) | `features/invitation/blocks/event.ts` |
| `Inv.Countdown` | Hitung mundur menuju acara (SSR-safe, `.can('countdown')`) | `features/invitation/blocks/countdown.ts` |
| `Inv.Gallery` | Grid foto galeri dengan rasio aspek tetap + lazy `GalleryLightbox` | `features/invitation/blocks/gallery.ts` |
| `Inv.LoveStory` | Timeline perjalanan kisah cinta mempelai | `features/invitation/blocks/love-story.ts` |
| `Inv.Gift` | Rekening hadiah + salin nomor rekening, QRIS, & alamat kirim | `features/invitation/blocks/gift.ts` |
| `Inv.Footer` | Penutup undangan & tanda tangan mempelai | `features/invitation/blocks/footer.ts` |
| `Inv.MusicPlayer` | Pemutar musik latar (aktif setelah interaksi "Buka Undangan") | `features/invitation/blocks/music-player.ts` |
| `Inv.RoyalBackdrop` | Efek kelopak jatuh halus (compositor-only, `prefers-reduced-motion`) | `features/invitation/blocks/royal-extras.ts` |
| `Inv.BottomNav` | Navigasi melayang bawah (`Home`, `Mempelai`, `Acara`, `Galeri`, `Ucapan`) | `features/invitation/blocks/royal-extras.ts` |
| `Reveal` | Pembungkus animasi scroll (`motion` + `prefers-reduced-motion`) | `features/invitation/ui/reveal.tsx` |

### `features/rsvp/` & `features/wishes/`
| Blok / Komponen | Kegunaan | Path |
|---|---|---|
| `Rsvp.Form` | Form konfirmasi kehadiran tamu (`useFetcher` + honeypot) | `features/rsvp/blocks/rsvp-form.ts` |
| `Wishes.Board` | Form & daftar ucapan doa tamu (`useFetcher` + honeypot) | `features/wishes/blocks/wishes-board.ts` |
| `Catalog.FilterBar` | Filter tag katalog template | `features/catalog/blocks/template-catalog.ts` |
| `Catalog.Grid` | Grid kartu katalog template + pratinjau | `features/catalog/blocks/template-catalog.ts` |
| `InvDash.FilterBar` | Filter status & pencarian terenkripsi `q` + modal buat undangan | `features/invitation-dashboard/blocks/invitation-dashboard.ts` |
| `InvDash.ListTable` | Daftar undangan klien + status & link pratinjau | `features/invitation-dashboard/blocks/invitation-dashboard.ts` |
| `InvDash.Editor` | Editor undangan lengkap + pilih template + upload foto + live preview | `features/invitation-dashboard/blocks/invitation-dashboard.ts` |
| `InvDash.PlatformHero` | Hero landing platform undangan | `features/invitation-dashboard/blocks/invitation-dashboard.ts` |

### Fitur Lainnya
- `features/erp/` — Blok ERP terisolasi: `ErpShell`, `ErpPage`, `ErpHeader`, `ErpKpiStrip`, `ErpFilterBar`, `ErpTable` (khusus tabel ber-border tegas).
- `features/settings/` — Panel pengaturan global & Workspace Switcher (`SettingsPanel`).
- `features/dashboard/` — Blok & UI untuk Overview (`/classic`).
- `features/work/` — Blok & UI untuk modul Work (`/work`).
- `features/worship/` — Blok & UI untuk modul Worship (`/worship`).
- `features/finance/` — Blok & UI untuk modul Finance (`/finance`).
- `features/trading/` — Blok & UI untuk modul Trading (`/trading`).

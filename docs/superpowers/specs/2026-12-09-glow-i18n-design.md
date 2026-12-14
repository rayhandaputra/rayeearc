# Glow — Locale Switching EN ⇄ ID

Tanggal: 2026-12-09
Status: Disetujui untuk diimplementasikan
Cakupan: `app/components/features/glow/**`, `app/modules/glow/**`, `app/routes/glow*`

## Masalah

`/glow` sudah punya `locale: 'EN' | 'ID'` di `GlowInitialPayload`, fungsi
`toggleLocale()` yang memanggil `glowApi.today.updatePreferences({ locale })`, dan
tombol switch di `GlowShell`. Namun belum ada satu pun terjemahan: seluruh label
masih hardcode bahasa Inggris di view, blok, dan constant.

## Tujuan

- Menekan tombol switch mengubah semua teks UI Glow secara instan ke ID atau EN.
- Semua teks berada di satu konstanta terpusat, dengan tipe yang memaksa
  kelengkapan terjemahan.
- Nama bulan, nama hari, dan format tanggal mengikuti locale aktif.
- Data yang diketik pengguna (judul task, catatan, nama barang) tidak diterjemahkan.

## Di luar cakupan

- Modul selain glow (finance, work, dashboard, dan seterusnya).
- Format mata uang dan angka. Tetap `en-US` dan `USD`.
- Perubahan skema backend atau payload. Preferensi locale sudah tersimpan.
- Penambahan library i18n pihak ketiga.

## Arsitektur

Dua file baru.

### `app/modules/glow/i18n.ts` — konstanta

```ts
export type GlowLocale = 'EN' | 'ID';

const GLOW_LABELS_EN = {
  'nav.today': 'Today',
  'nav.work': 'Work',
  'common.open': 'Open',
  'today.upcoming': 'Coming up',
  'today.upcomingEmpty': 'Nothing in the next 7 days',
  // ... semua teks UI Glow
} as const;

export type GlowKey = keyof typeof GLOW_LABELS_EN;

export const GLOW_LABELS: Record<GlowLocale, Record<GlowKey, string>> = {
  EN: GLOW_LABELS_EN,
  ID: { 'nav.today': 'Hari ini', /* ... */ },
};

export function glowIntlLocale(locale: GlowLocale): string {
  return locale === 'ID' ? 'id-ID' : 'en-US';
}
```

Aturan:

- Key memakai namespace bertitik: `nav.*`, `common.*`, `today.*`, `work.*`,
  `calendar.*`, `groceries.*`, `selfCare.*`, `fitness.*`, `notebook.*`,
  `money.*`, `mood.*`, `moneyCategory.*`.
- `GlowKey` diturunkan dari objek EN, sehingga `Record<GlowKey, string>` pada ID
  memaksa setiap key EN punya padanan ID. Key yang hilang gagal di `tsc`.
- Nilai boleh memakai placeholder `{name}` yang diisi parameter `t()`.

### `app/components/features/glow/ui/glow-i18n.ts` — hook

```ts
export function useGlowI18n() {
  const { state } = useGlowStore();
  const locale = state.locale;
  const intlLocale = glowIntlLocale(locale);
  return {
    locale,
    intlLocale,
    t(key: GlowKey, vars?: Record<string, string | number>): string,
    formatDate(date: Date, opts?: Intl.DateTimeFormatOptions): string,
  };
}
```

- `t()` mengambil `GLOW_LABELS[locale][key]`, jatuh ke EN bila nilai kosong atau
  key tidak ada.
- `formatDate()` memakai `new Intl.DateTimeFormat(intlLocale, opts)`.

## Sumber label dan cara menerjemahkan

Label berasal dari tiga tempat.

1. Literal di view dan blok → diganti `t('...')`.
2. Data payload: `state.tabs`, `state.moodOptions` → nilai adalah identifier
   stabil (mis. `'Work'`, `'Heavy'`). View memetakan id ke key lewat map
   eksplisit, data payload tidak diubah:
   ```ts
   const TAB_KEYS: Record<GlowTabId, GlowKey> = { today: 'nav.today', ... };
   const MOOD_KEYS: Record<MoodOption, GlowKey> = { Heavy: 'mood.heavy', ... };
   ```
3. `MONEY_CATEGORIES` di `glow-money.tsx` → `label` dipetakan lewat
   `MONEY_CATEGORY_KEYS: Record<MoneyCategoryId, GlowKey>`.

## Perubahan API blok

Blok berhenti menerima label string. View memegang key sendiri.

| Sebelum | Sesudah |
| --- | --- |
| `GlowWeekStrip(rangeLabel)` | `GlowWeekStrip()` |
| `GlowSchedule(title)` | `GlowSchedule()` |
| `GlowTrackers(title)` | `GlowTrackers()` |
| `GlowUpcoming(title, emptyText)` | `GlowUpcoming()` |
| `GlowReminders(title, emptyText)` | `GlowReminders()` |
| `GlowHabits(title)` | `GlowHabits()` |

Route `glow._index.ts` dan route tab lain memanggil blok tanpa argumen teks.
`app/modules/glow/sections.ts` ikut disederhanakan. Konstanta label yang menjadi
mati (`WEEK_RANGE_LABEL`, `SCHEDULE_TITLE`, `TRACKERS_TITLE`, `UPCOMING_TITLE`,
`UPCOMING_EMPTY`, `REMINDERS_TITLE`, `REMINDERS_EMPTY`, `HABITS_TITLE`,
`WORK_*_TITLE`, `WORK_NEXT7_EMPTY`, `CALENDAR_HIGHLIGHTS_TITLE`) dihapus dari
`constant.ts`. `GLOW_TABS`, `WEEK_DAYS`, `MOOD_OPTIONS` tetap sebagai bagian
kontrak payload.

## Tanggal dan waktu

- Setiap `toLocaleDateString('en-US', ...)` / `toLocaleString('en-US', ...)` yang
  memformat **tanggal** diganti `formatDate()` atau `intlLocale` dari hook.
  Daftar awal: `glow-calendar.tsx` (2), `glow-context.tsx` (1),
  `glow-fitness.tsx` (2), `glow-groceries.tsx` (2), `glow-money.tsx` (2),
  `glow-selfcare.tsx` (3), `glow-work.tsx` (1).
- `'December'` di `glow-fitness.tsx` diganti hasil format bulan dari tanggal nyata.
- `GlowWeekStrip('Nov 30 – Dec 6')` diganti range minggu aktif yang diformat per
  locale.
- Placeholder berisi contoh tanggal (mis. `Title (e.g. Fri, Dec 4)`)
  diterjemahkan beserta contoh formatnya.
- Format angka dan mata uang tidak berubah.

## Teks dinamis yang dibuat pengguna

`glow-context.tsx` membuat halaman notebook baru dengan judul `'Untitled'` dan
kategori `'General'`. Keduanya diambil dari `t()` pada saat pembuatan, memakai
locale aktif, sehingga tersimpan dalam bahasa yang sedang dipakai.

## Fallback

- Locale tidak ada pada payload lama → EN.
- Key ID kosong atau tidak ada → nilai EN.
- `tab.id` tak dikenal → tampilkan id apa adanya.
- Placeholder `t()` yang tidak diberi nilai → placeholder dibiarkan apa adanya.

## Berkas yang disentuh

Baru:

- `app/modules/glow/i18n.ts`
- `app/components/features/glow/ui/glow-i18n.ts`
- `app/modules/glow/i18n.check.ts`

View dan konteks:

- `app/components/features/glow/ui/glow-shell.tsx`
- `app/components/features/glow/ui/glow-week-strip.tsx`
- `app/components/features/glow/ui/glow-hero.tsx`
- `app/components/features/glow/ui/glow-schedule.tsx`
- `app/components/features/glow/ui/glow-trackers.tsx`
- `app/components/features/glow/ui/glow-category-row.tsx`
- `app/components/features/glow/ui/glow-right-cards.tsx`
- `app/components/features/glow/ui/glow-calendar.tsx`
- `app/components/features/glow/ui/glow-work.tsx`
- `app/components/features/glow/ui/glow-groceries.tsx`
- `app/components/features/glow/ui/glow-selfcare.tsx`
- `app/components/features/glow/ui/glow-fitness.tsx`
- `app/components/features/glow/ui/glow-notebook.tsx`
- `app/components/features/glow/ui/glow-money.tsx`
- `app/components/features/glow/ui/glow-context.tsx`

Blok dan modul:

- `app/components/features/glow/blocks/{glow-week-strip,glow-schedule,glow-trackers,glow-right-cards}.ts`
- `app/modules/glow/sections.ts`
- `app/modules/glow/constant.ts`

Route:

- `app/routes/glow._index.ts`
- `app/routes/glow.work.ts`
- `app/routes/glow.calendar.ts`
- `app/routes/glow.groceries.ts`
- `app/routes/glow.money.ts`
- `app/routes/glow.notebook.ts`
- `app/routes/glow.fitness.ts`
- `app/routes/glow.self-care.ts`

## Verifikasi

1. `pnpm typecheck` lulus. Ini bukti utama bahwa dict ID lengkap.
2. `pnpm tsx app/modules/glow/i18n.check.ts` lulus. Check berbasis `node:assert`
   memeriksa: paritas key EN/ID, fallback EN untuk key tak dikenal, dan
   pengisian placeholder `{name}`.
3. Audit grep: tidak ada `'en-US'` pada pemformatan tanggal di
   `app/components/features/glow/**`; tidak ada literal teks UI Inggris yang
   tersisa di JSX view glow.
4. Manual: buka setiap tab Glow, tekan switch EN ⇄ ID, pastikan seluruh teks dan
   nama bulan berubah tanpa reload, lalu refresh dan pastikan locale tetap.

## Risiko

- Jumlah string besar (±200). Risiko terbesar adalah teks yang terlewat; audit
  grep pada langkah verifikasi menutup sebagian, tinjauan manual di setiap tab
  menutup sisanya.
- Repo ini bukan git repository, sehingga spec tidak dapat di-commit.
- `backend/apps/builder/index.ts` baris 14 adalah parse-partial pada graf.
  File itu tidak termasuk cakupan perubahan ini, tetapi jangan mengandalkan graf
  untuk klaim isi baris tersebut.

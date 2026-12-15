# gen-landing-section — Design Spec

Date: 2026-12-15

## Goal

CLI generator yang membuat section baru untuk landing-v2 tanpa menyentuh file landing lama. Pola `Core.Band(...).id(...).body(Core.Custom(...))` berulang tiap section; generator menghemat token dan menjaga konsistensi.

## Scope

Satu section per invokasi: view component, data, dan wiring. Tidak membuat types global, server loader, atau route baru. Tidak mengubah halaman `/landing` yang existing.

## Approach (B — dipilih)

Generator membuat 2 file baru dan menambah 2 baris ke file existing:

1. `app/components/features/landing-v2/ui/<name>.tsx` — view component, props data array.
2. `app/modules/landing-v2/data/<name>.ts` — type `<Pascal>Item` + konstanta `<NAME>_DATA`.
3. Append 1 baris export di `app/components/features/landing-v2/index.ts`.
4. Append 1 baris section di `app/modules/landing-v2/sections.ts`.

File existing tidak membengkak. Duplikat dicegah dengan penanda komentar. Flag `--force` menimpa.

## CLI

Path: `tools/gen-landing-section/cli.ts`
Script: `npm run gen:landing-section`

Usage:

```
npm run gen:landing-section <nama-section> [options]

Options:
  --target <dir>              Root proyek (default: cwd)
  --module <nama>             Modul landing tujuan (default: landing-v2)
  --tone <base|surface|navy>  Band tone (default: base)
  --id <anchor>               Section anchor id (default: nama kebab)
  --compact                   Band compact = true
  --dry-run                   Preview tanpa menulis
  --force                     Timpa file / append ulang
  -h, --help                  Bantuan
```

Helper `toKebab`, `toPascal`, `toCamel` mengikuti `tools/gen-module/cli.ts`.

## Generated code

`<name>` = kebab (contoh `testimonial`, `faq`), `<Pascal>` = PascalCase, `<NAME>` = UPPER_SNAKE.

`data/<name>.ts`:

```ts
export type <Pascal>Item = {
  id: string;
  title: string;
  desc: string;
  image?: string;
};

export const <NAME>_DATA: <Pascal>Item[] = [
  { id: "item-1", title: "Judul", desc: "Deskripsi" },
];
```

`ui/<name>.tsx` — view dengan `space-y-*`, `rounded-3xl`, token `--pal-*`, mengikuti gaya `sections-view.tsx`.

`index.ts` — baris dengan penanda:

```ts
// gen-landing-section:<name>
export { <Pascal>View } from "./ui/<name>";
// /gen-landing-section:<name>
```

`sections.ts` — dua blok penanda terpisah. Blok import disisipkan tepat setelah import existing di bagian atas; blok section disisipkan di akhir file.

Blok import (dekat atas):

```ts
// gen-landing-section:imports
import * as TestimonialData from "./data/testimonial";
// /gen-landing-section:imports
```

Blok section (akhir file):

```ts
// gen-landing-section:section:testimonial
export const TestimonialSection = () =>
  Core.Band("base")
    .id("testimonial")
    .body(Core.Custom(Landing.TestimonialView, { items: TestimonialData.TESTIMONIAL_DATA }));
// /gen-landing-section:section:testimonial
```

Tool menyisipkan baris ke blok yang sudah ada atau membuat blok jika belum ada. `--force` mengganti seluruh isi blok.

## Idempotency

- Jika file baru sudah ada dan tanpa `--force`: `SKIP`.
- Jika blok penanda `<name>` sudah ada di `index.ts` / `sections.ts`: `SKIP`, kecuali `--force` (hapus blok lama lalu tulis ulang).
- `--dry-run` mencetak `CREATE`/`OVERWRITE`/`SKIP` tanpa menulis.

## Error handling

- Nama wajib; kosong → error + exit 1.
- `--tone` selain tiga nilai → error.
- Nama modul tidak ditemukan → error.
- Semua error diawali `[gen-landing-section]`.

## Testing

- `--dry-run` tidak mengubah disk.
- Generate `testimonial` di modul `landing-v2` → 2 file baru, 2 blok append.
- Jalankan ulang tanpa `--force` → semua `SKIP`.
- `--force` → menimpa isi sesuai argumen baru.
- `npx tsc --noEmit` tetap 0 error, `npm run build` sukses.
- Verifikasi route `/landing-v2` tidak berubah dan `/landing` utuh.

## Image asset convention

Section dengan gambar memakai aset di `public/kinau-landing-asset/`, path `/kinau-landing-asset/<file>` (sama seperti `/landing`). Contoh yang dipakai landing-v2:

- `AboutCompanyView` → `/kinau-landing-asset/company-kinau-logo.jpeg`
- `ProductionMachineView` → `/kinau-landing-asset/printer-card.png`

Generator tidak membuat file gambar. Jika section baru butuh gambar, data item menyimpan field `image` dan view merender `<img src={item.image} ... loading="lazy" />`.

## Out of scope

- Types global di `types.ts`.
- Route / loader / server.
- Modul selain landing-v2 (meski `--module` generik, tidak diuji).
- Menyalin atau membuat file gambar baru.

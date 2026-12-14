# `gen-module` — Generator Modul Modular + TS Builder

CLI generator di `tools/gen-module/cli.ts` untuk membuat kerangka modul baru sesuai standar [PANDUAN-MODULAR-BUILDER.md](../PANDUAN-MODULAR-BUILDER.md), mendukung **Next.js App Router (FE + BE fullstack)** dan **React Router 7 / Remix**.

## Penggunaan

```bash
pnpm gen:module <nama-modul> [options]
```

### Opsi

| Flag | Default | Keterangan |
|---|---|---|
| `--target <dir>` | `process.cwd()` | Root proyek tujuan (bisa lintas repo, misal `../unisma-fe-kerjasama`) |
| `--framework <nextjs\|rr7>` | Auto-detect | Deteksi otomatis dari `next.config.*` / `src/app`, atau paksa manual |
| `--route <path>` | `<nama-modul>` | Sub-path route halaman |
| `--title <judul>` | PascalCase nama modul | Judul default pada `UI.Layout(...)` |
| `--dry-run` | `false` | Preview daftar file tanpa menulis ke disk |
| `--force` | `false` | Timpa file yang sudah ada |

## Output per Framework

### 1. Next.js App Router (`--framework nextjs`)

Cocok untuk proyek fullstack Next.js (`src/builder/` + `src/modules/`):

- `src/modules/<nama>/constant.ts` — API endpoints, `BREADCRUMB`, `COLUMNS`, `FIELDS`, skema `zod`, dan tipe data
- `src/modules/<nama>/server.ts` — `"use server"` (`load<Nama>Page()` dengan RBAC `getPermissions()` + `<nama>Action` via `defineActions`)
- `src/modules/<nama>/sections.ts` — `"use client"` blok UI (`UI.Card`, `UI.Table`, `UI.FormModal`, `UI.Stat`)
- `src/modules/<nama>/view.ts` — `"use client"` peta halaman via `UI.createPage`
- `src/app/(main)/<route>/page.tsx` — Server Component tipis yang memanggil `load<Nama>Page()` dan merender `<View data={data} />`

### 2. React Router 7 / Remix (`--framework rr7`)

- `app/modules/<nama>/constant.ts`
- `app/modules/<nama>/server.ts` (`loader` + `action`)
- `app/modules/<nama>/sections.ts`
- `app/routes/<route>.ts` (`export { loader, action }` + `UI.createPage`)

## Contoh

```bash
# Preview generate modul "partner" ke repo unisma-fe-kerjasama
pnpm gen:module partner \
  --target /home/rayhan/Workspaces/Developments/UNISMA/unisma-fe-kerjasama \
  --title "Mitra Kerjasama" \
  --dry-run

# Generate sungguhan
pnpm gen:module partner \
  --target /home/rayhan/Workspaces/Developments/UNISMA/unisma-fe-kerjasama \
  --title "Mitra Kerjasama"
```

## Catatan

- File yang sudah ada akan di-`SKIP` secara default kecuali `--force` diberikan.
- Untuk Next.js, pastikan `src/builder/` sudah terpasang di proyek target.

# Panduan Arsitektur Modular + TS Builder

> Status: **usulan**, belum menggantikan `SKILL.md`.
> Contoh memakai Remix. Untuk React Router 7 atau Next.js, sesuaikan import dan cara loader/action.

## 1. Tujuan

- Developer cepat dan terstruktur, tanpa bergantung pada AI Agent.
- AI Agent bisa membantu tanpa membaca ribuan baris.
- File pertama yang dibuka langsung menunjukkan peta halaman.
- Tag HTML dan gaya tidak ditulis di route maupun modul.
- **Route sebagai Playground Tata Letak (Anti-Monolith Section):** Dilarang membungkus seluruh isi halaman ke dalam 1 section tunggal (mis. `MainBoard(data)`). Setiap bagian visual utama (Header, KPI Strip, Filter/Toolbar, Table/Grid) wajib dipecah menjadi blok & section terpisah agar `routes/<nama>.ts` langsung menggambarkan struktur tata letak halaman (`UI.Page(...).header(...).body(...)`).
- **Warna Wajib via CSS Variables Global:** Semua warna background, surface, border, dan text pada komponen UI wajib menggunakan CSS variables di `app/index.css` (`--pal-*` atau `--glow-*`), bukan hardcode hex langsung di komponen.

## 2. Struktur folder

```
app/
├─ routes/orders.ts           # peta halaman
├─ modules/order/
│  ├─ constant.ts             # endpoint, breadcrumb, kolom, field, tipe
│  ├─ server.ts               # loader + action
│  └─ sections.ts             # potongan UI
├─ builder/                   # mesin TS builder & server helper (ditulis sekali)
│  ├─ node.ts                 # dasar blok + RBAC
│  ├─ page.ts                 # createPage
│  ├─ query.ts
│  ├─ types.ts                # core types (Crumb, Column, Field)
│  ├─ theme.ts
│  ├─ api.ts                  # khusus server
│  ├─ auth.ts                 # khusus server
│  └─ action.ts               # khusus server
└─ components/
   ├─ core/                   # UI primitives & layout shell generik (index.ts, blocks/, ui/)
   ├─ shared/                 # blok bisnis lintas fitur (index.ts, types.ts, blocks/, ui/)
   └─ features/<nama>/        # blok & UI spesifik satu fitur (index.ts, types.ts, blocks/, ui/)
```

| Pertanyaan | Buka |
|---|---|
| Halamannya seperti apa? | `routes/` |
| Datanya apa? | `modules/<nama>/constant.ts` |
| Ambil dan kirim bagaimana? | `modules/<nama>/server.ts` |
| Tiap blok isinya apa? | `modules/<nama>/sections.ts` |
| Mesin & helper server? | `builder/` |
| Daftar komponen & hook yang sudah ada? | `components/ARC.md` |
| UI generik & layout shell? | `components/core/` |
| Blok bisnis lintas fitur (2+ modul)? | `components/shared/` |
| Blok & UI khusus satu fitur? | `components/features/<nama>/` |

- Buat file hanya kalau ada isinya. Halaman statis cukup `sections.ts`.
- Modul besar dipecah per halaman, misalnya `modules/order/detail/`.
- `types.ts` fitur dipisah di `components/features/<nama>/types.ts`; core types di `builder/types.ts`; shared types di `components/shared/types.ts`.
- `README.md` per modul opsional, untuk aturan bisnis yang tidak terlihat dari kode.

### Aturan Batas Layer (`components/{core, shared, features}`)

- **`builder/`**: mesin murni (`node`, `page`, `query`, `theme`, `types`, `api`, `auth`, `action`). **Dilarang** mengimpor dari `components/` maupun `modules/`.
- **`components/core/`**: UI primitives & layout shell generik (`Layout`, `HudShell`, `Grid`, `Card`, `Table`, `Stat`, `FormModal`, `SideNav`, dll). Hanya boleh mengimpor dari `builder/`, **dilarang** mengimpor dari `shared/` atau `features/`.
- **`components/shared/`**: komponen & blok bisnis yang dipakai oleh **2+ fitur** (mis. `StatStrip`, `QuickEntryBar`, `EntryChecklist`, `WaitingList`, `Pomodoro`, `BriefCard`). Hanya boleh mengimpor dari `builder/` dan `components/core/`.
- **`components/features/<nama>/`**: blok, UI, dan `types.ts` spesifik satu fitur. Boleh mengimpor dari `builder/`, `components/core/`, `components/shared/`, dan folder internalnya sendiri. **Dilarang** cross-import ke `components/features/<fitur-lain>/`.
- **`modules/<nama>/`**: orkestrasi data & section halaman (`constant.ts`, `server.ts`, `sections.ts`) yang merangkai `core`, `shared`, dan `features/<nama>`.

## 3. Contoh modul `order`

```ts
// routes/orders.ts
import { createPage } from "~/builder/page";
import * as UI from "~/components/core";
import { BREADCRUMB, type OrderData } from "~/modules/order/constant";
import { OrderTable, OrderSummary } from "~/modules/order/sections";

export { loader, action } from "~/modules/order/server";

export default createPage<OrderData>((data) =>
  UI.Layout("Daftar Pesanan")
    .breadcrumb(BREADCRUMB)
    .body(
      UI.Grid(2).body(
        OrderTable(data),
        OrderSummary(data),
      ),
    ),
);
```

```ts
// modules/order/constant.ts
import type { Column, Crumb, Field } from "~/builder/types";

export const ORDER_API = {
  LIST: "/order/list",
  CREATE: "/order/create",
} as const;

export const BREADCRUMB: Crumb[] = [{ label: "Pesanan", to: "/orders" }];

export const COLUMNS: Column[] = [
  { key: "name", label: "Nama" },
  { key: "qty", label: "Jumlah" },
];

export const FIELDS: Field[] = [
  { name: "name", label: "Nama", type: "text", required: true },
  { name: "qty", label: "Jumlah", type: "number", required: true },
];

export type Order = { name: string; qty: number };
export type OrderData = { orders: Order[]; permissions: string[] };
```

```ts
// modules/order/server.ts
import { json, LoaderFunction } from "remix";
import { api } from "~/builder/api";
import { getPermissions } from "~/builder/auth";
import { defineActions } from "~/builder/action";
import { ORDER_API } from "./constant";

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes("order.read")) throw new Response("Tidak diizinkan", { status: 403 });
  return json({ orders: await api.get(request, ORDER_API.LIST), permissions });
};

export const action = defineActions({
  "order-create": {
    can: "order.create",
    run: (request, data) => api.post(request, ORDER_API.CREATE, data),
  },
});
```

```ts
// modules/order/sections.ts
import * as Core from "~/components/core";
import { COLUMNS, FIELDS, type OrderData } from "./constant";

export const OrderTable = ({ orders }: OrderData) =>
  Core.Card("Pesanan")
    .action(Core.FormModal("Tambah").can("order.create").intent("order-create").fields(FIELDS))
    .body(Core.Table().columns(COLUMNS).rows(orders));

export const OrderSummary = ({ orders }: OrderData) =>
  Core.Card("Ringkasan").body(Core.Stat("Total", orders.length));
```

Tukar posisi blok cukup dengan menukar baris di route.

## 4. Builder

Yang masih harus dibuat atau disambungkan ke kode lama: `builder/api.ts`, `builder/auth.ts` (`getPermissions`), dan komponen di `builder/ui/`.

### Blok hanya dimuat kalau dipakai

- Blok yang tidak dipanggil tidak di-render.
- `index.ts` memakai re-export per file dan dipanggil dengan `import * as UI`, supaya kode yang tidak dipakai bisa dibuang dari bundle. Jangan kumpulkan builder dalam satu objek `UI = { ... }`.
- Sudah diuji di esbuild polos. Hasil bundle di Remix tetap perlu dicek.
- Sidebar ditaruh di `root.tsx` atau layout route, bukan di `UI.Layout` tiap halaman.

```ts
// builder/types.ts
export type Crumb = { label: string; to: string };
export type Column = { key: string; label: string };
export type Field = { name: string; label: string; type: "text" | "number"; required?: boolean };
```

```ts
// builder/node.ts
import type { ReactElement } from "react";

export type Can = (permission: string) => boolean;

export interface Block {
  can(permission: string): this;
  build(can: Can): ReactElement | null;
}

export function block(render: (can: Can) => ReactElement): Block {
  let permission: string | undefined;
  return {
    can(p) { permission = p; return this; },
    build: (can) => (permission && !can(permission) ? null : render(can)),
  };
}
```

```ts
// builder/index.ts
export { Layout } from "./blocks/layout";
export { Grid } from "./blocks/grid";
export { Card } from "./blocks/card";
export { Table } from "./blocks/table";
export { Stat } from "./blocks/stat";
export { FormModal } from "./blocks/form-modal";
export { Custom } from "./blocks/custom";
export { createPage } from "./page";
```

```ts
// builder/page.ts
import { useLoaderData } from "remix";
import type { Block } from "./node";

export function createPage<T extends { permissions: string[] }>(view: (data: T) => Block) {
  return function ModulePage() {
    const data = useLoaderData() as T;
    return view(data).build((p) => data.permissions.includes(p));
  };
}
```

```ts
// builder/blocks/layout.ts
import { createElement } from "react";
import { Layout as View } from "../ui/layout";
import { block, Block } from "../node";
import type { Crumb } from "../types";

/** @example UI.Layout("Judul").breadcrumb(BREADCRUMB).body(UI.Card("Isi")) */
export function Layout(title: string) {
  let breadcrumb: Crumb[] = [];
  let children: Block[] = [];
  const self = Object.assign(
    block((can) => createElement(View, { title, breadcrumb }, ...children.map((c) => c.build(can)))),
    {
      breadcrumb(v: Crumb[]) { breadcrumb = v; return self; },
      body(...v: Block[]) { children = v; return self; },
    },
  );
  return self;
}
```

```ts
// builder/blocks/grid.ts
import { createElement } from "react";
import { Grid as View } from "../ui/grid";
import { block, Block } from "../node";

/** @example UI.Grid(2).body(UI.Card("A"), UI.Card("B")) */
export function Grid(cols: 1 | 2 | 3) {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) => createElement(View, { cols }, ...children.map((c) => c.build(can)))),
    { body(...v: Block[]) { children = v; return self; } },
  );
  return self;
}
```

```ts
// builder/blocks/card.ts
import { createElement } from "react";
import { Card as View } from "../ui/card";
import { block, Block } from "../node";

/** @example UI.Card("Judul").span(2).can("order.read").body(UI.Stat("Total", 10)) */
export function Card(title: string) {
  let action: Block | undefined;
  let span: 1 | 2 | 3 = 1;
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        View,
        { title, span, action: action?.build(can) },
        ...children.map((c) => c.build(can)),
      ),
    ),
    {
      action(v: Block) { action = v; return self; },
      span(v: 1 | 2 | 3) { span = v; return self; },
      body(...v: Block[]) { children = v; return self; },
    },
  );
  return self;
}
```

```ts
// builder/blocks/table.ts
import { createElement } from "react";
import { DataTable } from "../ui/data-table";
import { block } from "../node";
import type { Column } from "../types";

/** @example UI.Table().columns(COLUMNS).rows(orders) */
export function Table() {
  let columns: Column[] = [];
  let rows: object[] = [];
  const self = Object.assign(block(() => createElement(DataTable, { columns, rows })), {
    columns(v: Column[]) { columns = v; return self; },
    rows(v: object[]) { rows = v; return self; },
  });
  return self;
}
```

```ts
// builder/blocks/stat.ts
import { createElement } from "react";
import { Stat as View } from "../ui/stat";
import { block } from "../node";

/** @example UI.Stat("Total", orders.length) */
export function Stat(label: string, value: string | number) {
  return block(() => createElement(View, { label, value }));
}
```

```ts
// builder/blocks/form-modal.ts
import { createElement } from "react";
import { FormModal as View } from "../ui/form-modal";
import { block } from "../node";
import type { Field } from "../types";

/** @example UI.FormModal("Tambah").intent("order-create").fields(FIELDS) */
export function FormModal(label: string) {
  let intent = "";
  let fields: Field[] = [];
  const self = Object.assign(block(() => createElement(View, { label, intent, fields })), {
    intent(v: string) { intent = v; return self; },
    fields(v: Field[]) { fields = v; return self; },
  });
  return self;
}
```

```ts
// builder/blocks/custom.ts
import { createElement, ComponentType } from "react";
import { block } from "../node";

/** Jalan keluar untuk UI unik. Komponennya ditulis di builder/ui. */
export function Custom<P extends object>(component: ComponentType<P>, props: P) {
  return block(() => createElement(component, props));
}
```

```ts
// builder/action.ts
import { json, ActionFunction } from "remix";
import { getPermissions } from "./auth";

type Handler = (request: Request, data: Record<string, unknown>) => Promise<unknown>;

export const defineActions = (map: Record<string, { can: string; run: Handler }>): ActionFunction =>
  async ({ request }) => {
    const { intent, ...data } = Object.fromEntries(await request.formData());
    const item = map[String(intent)];
    if (!item) return json({ error: "Aksi tidak dikenal" }, { status: 400 });

    const permissions = await getPermissions(request);
    if (!permissions.includes(item.can)) return json({ error: "Tidak diizinkan" }, { status: 403 });

    try {
      return json(await item.run(request, data));
    } catch (e) {
      if (e instanceof Response) throw e; // redirect tetap jalan
      return json({ error: "Gagal memproses" }, { status: 500 });
    }
  };
```

### Lazy load untuk komponen berat

Hanya untuk modal, chart, dan editor. `Card` atau `Grid` tidak perlu.

```js
// di dalam builder/ui/form-modal
const Dialog = lazy(() => import("./dialog")); // diunduh saat pertama dibuka

open ? createElement(Suspense, { fallback: "Memuat..." }, createElement(Dialog, props)) : null
```

Chart yang langsung tampil sebaiknya dirender di client saja, karena `lazy` saat SSR butuh dukungan khusus.

### RBAC dan handling

| Kondisi | Ditangani di |
|---|---|
| Blok disembunyikan | `.can()`, opsional |
| Aksi ditolak | `defineActions`, izin wajib |
| Data tidak boleh dilihat | `loader`, cek izin sebelum mengambil data |
| Loader gagal atau ditolak | `ErrorBoundary` dan `CatchBoundary`, diekspor dari route |
| Data kosong | default di `DataTable` |
| Sedang mengirim, pesan error | `FormModal` |

`.can()` hanya mengatur tampilan. Keamanan tetap di server.

## 5. Gaya terpusat

```ts
// builder/theme.ts
export const themes = {
  default: { primary: "#2563eb", surface: "#ffffff", radius: "8px" },
  appleLike: { primary: "#007aff", surface: "#f5f5f7", radius: "14px" },
};

export const activeTheme = themes.appleLike;
```

`builder/ui` membaca nilai ini, sebaiknya lewat CSS variable.

| Permintaan client | Yang diubah |
|---|---|
| Warna, font, radius, bayangan | `builder/theme.ts` |
| Bentuk sidebar, header, tabel | `builder/ui/` |
| Template semua halaman | komponen `Layout` di `builder/ui/` |
| Posisi blok di satu halaman | route halaman itu |

## 6. Aturan inti

- Route hanya berisi susunan blok: tanpa fetch, logika, atau `className`. Maksimal sekitar 30 baris.
- Modul tidak menentukan warna atau `className`.
- `server.ts` terpisah dari file yang dipakai browser. `api.ts`, `auth.ts`, dan `action.ts` hanya diimpor dari `server.ts`, bukan dari `components/`.
- URL untuk filter, page, sort, tab — dikirim sebagai satu param `q` terenkripsi (lihat "Aturan query params" di bawah). Modal dan input pakai state lokal.
- Jangan taruh data sensitif di URL. Cek hak akses dan validasi di server.
- Jangan panggil hooks di dalam `build()`, taruh di komponen `ui/` masing-masing layer (`components/core/ui/`, `components/shared/ui/`, atau `components/features/<nama>/ui/`).
- Kalau pakai Tailwind, tulis nama class utuh, jangan dirakit dari string.
- Tambah builder hanya kalau polanya berulang.

### Aturan query params: satu `q` terenkripsi + dipendekkan

Semua state URL ditulis sebagai satu param `q`. Format:

```
route-url?q={pendek(encrypt(params))}
```

- **Alur kirim:** objek param → alias pendek (`mode`→`m`, `domain`→`d`, dst.) → dipadatkan → dienkripsi → base64url → `q=<token>`.
  Contoh: `?mode=focus&domain=Trading` tidak ditulis apa adanya, dan hasil enkripsi panjang seperti `q=awjdhakwdhaukwdhkawhkjdhakwhd` dipendekkan menjadi `q=dawhkdah`.
- **Alur terima:** `q` didekrip dulu, lalu dikembalikan menjadi objek param sebelum dipakai loader atau komponen.
- Helper tunggal di `builder/query.ts`: `encodeQuery(params)` dan `decodeQuery(q)`. Client dan server memakai helper yang sama. Jangan merakit atau membaca `q` manual di modul/route.
- Kunci enkripsi disimpan di env, jangan hardcode. Karena client ikut mengenkripsi, tujuannya menyamarkan dan memadatkan, bukan keamanan mutlak — hak akses dan validasi tetap dicek di server setelah dekrip.
- Urutan pemendekan: alias kunci dulu, lalu kompresi. Kalau token masih panjang, simpan payload di store dan kirim id referensi pendek sebagai `q`.
- `q` yang gagal dekrip dianggap param kosong: pakai nilai default, jangan error 500.
- Yang boleh lewat `q`: filter, page, sort, tab, mode, domain. Modal, input form, dan data besar tetap state lokal atau body request.

## 7. Perbedaan dengan `SKILL.md` saat ini

| `SKILL.md` | Usulan | Alasan |
|---|---|---|
| `components/features/` | `modules/` | Loader/action bukan komponen |
| `components/{core,shared}` | `builder/` | Mesin di satu tempat |
| Route hanya re-export | Route juga memuat peta layout | Halaman terbaca dari file pertama |
| Hampir semua state di URL terenkripsi | Hanya filter, page, sort, tab | Bisa memicu loader ulang, sulit di-debug |
| `ARCH.md` + 2 diagram wajib | `README.md` opsional | Berat dirawat, cepat basi |

`SKILL.md` melarang `app/features/` dan banyak `useState`, jadi sepakati perubahan ini dengan tim dulu.

## 8. Penjaga aturan (ESLint)

Format untuk `.eslintrc.js`. Flat config (`eslint.config.js`) perlu disesuaikan.

```js
module.exports = {
  // ...konfigurasi yang sudah ada
  overrides: [
    {
      files: ["app/modules/**/*.ts", "app/routes/**/*.ts"],
      rules: {
        "no-restricted-syntax": [
          "error",
          {
            selector:
              "CallExpression[callee.name='createElement'], CallExpression[callee.property.name='createElement']",
            message: "Pakai UI dari ~/builder, jangan createElement.",
          },
        ],
      },
    },
    {
      files: ["app/modules/**/*.tsx", "app/routes/**/*.tsx"],
      rules: {
        "no-restricted-syntax": [
          "error",
          { selector: "Program", message: "Di sini hanya .ts. TSX taruh di builder/ui." },
        ],
      },
    },
  ],
};
```

Jalankan di CI atau pre-commit. Terapkan bertahap per modul yang sudah dimigrasi.

## 9. Bantuan saat live coding (VS Code)

```json
// .vscode/extensions.json
{
  "recommendations": ["dbaeumer.vscode-eslint", "usernamehw.errorlens"]
}
```

Snippet (ketik `mpage`, lalu Tab):

```json
// .vscode/module.code-snippets
{
  "Module page": {
    "scope": "typescript",
    "prefix": "mpage",
    "body": [
      "import * as UI from \"~/builder\";",
      "",
      "export default UI.createPage(() =>",
      "  UI.Layout(\"${1:Judul}\").body(",
      "    UI.Card(\"${2:Blok}\").body($0),",
      "  ),",
      ");"
    ]
  }
}
```

- JSDoc `@example` di builder muncul saat hover atau autocomplete.
- `npx tsc --noEmit --watch` di terminal kedua.
- Anjuran pakai level `"warn"`, larangan pakai `"error"`.

## 10. Urutan penerapan

1. Sepakati perubahan dengan tim.
2. Cek `~/builder` lama (`UI.Div`, `createPage`) agar tidak membuat mesin ganda.
3. Migrasikan satu halaman asli sebagai contoh acuan.
4. Pasang JSDoc, snippet, ekstensi, lalu ESLint.
5. Buat generator `npm run gen <nama>` (belum dibuat).
6. Pendekkan `SKILL.md`: peta folder, aturan inti, dan "tiru `modules/order`".
7. Sesuaikan `npm run audit:builder` dan `npm run profile:layout` bila perlu.

## 11. Apakah ini best practice?

Belum sepenuhnya. Ini rancangan yang cocok dengan tujuan tim, dan sebagian adalah pilihan gaya.

| Bagian | Penilaian |
|---|---|
| Route tipis, modul per fitur, constant terpisah | Praktik yang umum |
| Cek izin dan validasi di server | Wajib |
| Theme terpusat, lazy load untuk yang berat | Praktik yang umum |
| Halaman memakai builder `.ts`, bukan JSX | Tidak umum, pilihan tim |

**Harga builder:** developer React baru harus belajar "bahasa" internal, builder harus dirawat, contoh dari internet tidak bisa langsung ditempel, dan debugging bertambah satu lapisan.

**Alternatif:** tanpa aturan "tanpa tag HTML", JSX dengan komponen siap pakai (`<Page>`, `<Card>`, `<DataTable>`) hampir sama ringkas dengan beban rawat lebih kecil. Builder layak kalau keseragaman antar developer jadi prioritas utama.

### Yang masih kurang sebelum produksi

- [ ] Validasi input di server dengan skema, misalnya Zod.
- [ ] Tipe ketat, termasuk nama izin (bukan string bebas).
- [ ] Tes untuk `defineActions` dan RBAC.
- [ ] Pagination, filter, dan sort di tabel (belum dirancang).
- [ ] Proteksi CSRF dan penanganan sesi habis.

### Langkah berikutnya

Berhenti merancang. Migrasikan satu halaman asli yang cukup rumit (tabel, form, beda hak akses), lalu bandingkan dengan versi lama: lama pengerjaan, jumlah file yang dibuka, dan apakah rekan tim paham tanpa dijelaskan.

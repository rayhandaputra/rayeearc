# Spesifikasi Implementasi: Internal CLI Scaffold Generator (`tools/scaffold`)

Dokumen ini adalah spesifikasi teknis lengkap untuk membangun internal CLI code generator berbasis TypeScript pada proyek **React Router 7**. Gunakan instruksi di bawah ini untuk membuat seluruh direktori, file template `.tpl`, dan skrip CLI secara otomatis.

---

## 1. Tujuan & Arsitektur

Membangun CLI tool internal pada direktori `tools/scaffold/` yang mampu menghasilkan struktur modul dan halaman baru beserta komentar panduan (gaya CodeIgniter 3) untuk ekosistem `app/builder` pada proyek React Router 7.

### Perintah yang Didukung
1. `npm run scaffold init` — Membuat file konfigurasi `scaffold.config.json` di root proyek.
2. `npm run scaffold module <nama> [--pages list,form,detail,preview]` — Membuat modul lengkap beserta halaman standar.
3. `npm run scaffold apply <path/ke/file.spec.ts>` — Menghasilkan modul dan halaman berdasarkan file narasi/spesifikasi TypeScript.
4. `npm run scaffold page <nama-modul> <preset>` — Menambahkan satu halaman (`list` | `form` | `detail` | `preview`) ke modul yang sudah ada.
5. `npm run scaffold catalog` — Memindai seluruh fungsi/komponen yang di-export dari `app/builder` dan `app/components`.

> **Registrasi rute (konvensi flat routes):** `app/routes.ts` tetap memakai `flatRoutes()` dan **tidak pernah diubah**. Rute terdaftar otomatis lewat konvensi penamaan file di `app/routes/` (detail di Langkah 4). URL kustom dapat diatur lewat field `route` pada file spec `apply`.

### Flag Global
- `--dry-run`: Menampilkan daftar file dan perubahan rute tanpa menulis ke disk.
- `--force`: Menimpa file yang sudah ada.
- `--no-comments`: Menghapus blok komentar header dokumentasi pada file hasil generate.

---

## 2. Struktur Direktori Target

Buat struktur folder dan file berikut di dalam root proyek:

```text
tools/scaffold/
├─ package.json
├─ templates/
│  ├─ init/
│  │  └─ scaffold.config.json.tpl
│  └─ module/
│     ├─ constant.ts.tpl
│     ├─ server.ts.tpl
│     ├─ sections.ts.tpl
│     └─ route.ts.tpl
└─ src/
   ├─ utils.ts
   └─ cli.ts
```

---

## 3. Tugas Eksekusi AI Agent

Lakukan langkah-langkah berikut secara berurutan:

### Langkah 1: Konfigurasi `package.json`

1. Buat file `tools/scaffold/package.json` dengan isi berikut:

```json
{
  "name": "@internal/scaffold",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "bin": {
    "scaffold": "./src/cli.ts"
  },
  "dependencies": {
    "tsx": "^4.19.0"
  }
}
```

2. Periksa `package.json` di root proyek. Pastikan `tsx` terpasang (sebagai `devDependencies` atau di root) dan tambahkan entri berikut pada bagian `"scripts"`:

```json
"scaffold": "tsx tools/scaffold/src/cli.ts"
```

---

### Langkah 2: Buat File Template (`.tpl`)

Buat seluruh file template berikut di dalam `tools/scaffold/templates/`:

#### 2.1. `tools/scaffold/templates/init/scaffold.config.json.tpl`
```json
{
  "framework": "react-router-7",
  "appDir": "app",
  "alias": "~",
  "routesFile": "app/routes.ts",
  "defaultPages": ["list", "form", "detail", "preview"]
}
```

#### 2.2. `tools/scaffold/templates/module/constant.ts.tpl`
```ts
/**
 * ============================================================================
 * KONSTANTA MODUL : {{title}} ({{name}})
 * ============================================================================
 * Dipakai bersama oleh seluruh halaman (list, form, detail, preview).
 * Ubah daftar kolom, permission, dan tipe data utama di file ini.
 * ============================================================================
 */
import type { Column } from "{{alias}}/builder/types";

export const PERMISSIONS = {{permissions}} as const;

export const BREADCRUMB = [
  { label: "Dashboard", to: "/" },
  { label: "{{title}}", to: "/{{plural}}" },
];

export const COLUMNS: Column[] = {{columns}};

export type {{Name}}Item = {
  id: string;
  name: string;
  status: string;
  createdAt: string;
};

export type {{Name}}ListData = {
  items: {{Name}}Item[];
  permissions: string[];
};

export type {{Name}}FormData = {
  item: {{Name}}Item | null;
  permissions: string[];
};

export type {{Name}}DetailData = {
  item: {{Name}}Item;
  permissions: string[];
};

export type {{Name}}PreviewData = {
  item: {{Name}}Item;
  permissions: string[];
};
```

#### 2.3. `tools/scaffold/templates/module/server.ts.tpl`
```ts
/**
 * ============================================================================
 * DATA & AKSI SERVER : {{title}} ({{page}})
 * ============================================================================
 * - loader() : Dipanggil saat halaman dibuka (GET) untuk mengambil data.
 * - action() : Dipanggil saat form dikirim (POST) untuk simpan/ubah/hapus.
 * ============================================================================
 */
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { getPermissions } from "{{alias}}/builder/auth";
import type { {{Name}}{{Page}}Data } from "{{alias}}/modules/{{name}}/constant";

export async function loader({ params, request }: LoaderFunctionArgs): Promise<{{Name}}{{Page}}Data> {
  const permissions = await getPermissions(request);
  // TODO: Hubungkan dengan {{alias}}/builder/api atau {{alias}}/builder/query
  {{loaderReturn}}
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("_intent") ?? "");

  // TODO: Hubungkan dengan {{alias}}/builder/action (defineActions)
  return { ok: true, intent };
}
```

#### 2.4. `tools/scaffold/templates/module/sections.ts.tpl`
```ts
/**
 * ============================================================================
 * BLOK TAMPILAN : {{title}} ({{page}})
 * ============================================================================
 * Setiap fungsi di bawah ini mengembalikan blok UI dari {{alias}}/builder.
 * Tambahkan atau ubah susunan komponen di dalam masing-masing fungsi blok.
 * ============================================================================
 */
import * as UI from "{{alias}}/builder";
import { COLUMNS, type {{Name}}{{Page}}Data } from "{{alias}}/modules/{{name}}/constant";

{{sectionsBody}}
```

#### 2.5. `tools/scaffold/templates/module/route.ts.tpl`
```ts
/**
 * HALAMAN : {{pageTitle}}   (jenis: {{page}})
 * URL     : {{route}}
 * Data    : modules/{{name}}/{{page}}/server.ts   (loader + action)
 * Blok    : modules/{{name}}/{{page}}/sections.ts
 *
 * CARA MENGUBAH
 * - Tukar posisi blok   -> tukar urutan di dalam .body(...)
 * - Tambah blok         -> buat fungsi di sections.ts, panggil di sini
 * - Sembunyikan per izin -> tambah .can("{{updatePerm}}") pada blok
 * - Daftar komponen     -> npx scaffold catalog
 */
import * as UI from "{{alias}}/builder";
import { BREADCRUMB, type {{Name}}{{Page}}Data } from "{{alias}}/modules/{{name}}/constant";
import { {{sectionImports}} } from "{{alias}}/modules/{{name}}/{{page}}/sections";

export { loader, action } from "{{alias}}/modules/{{name}}/{{page}}/server";

export default UI.createPage<{{Name}}{{Page}}Data>((data) =>
  UI.Layout("{{pageTitle}}")
    .breadcrumb(BREADCRUMB)
    .body(
{{bodyCalls}}
    ),
);
```

---

### Langkah 3: Buat Source Code CLI (`src/utils.ts` & `src/cli.ts`)

#### 3.1. `tools/scaffold/src/utils.ts`
```ts
import fs from "node:fs";
import path from "node:path";

export interface ScaffoldConfig {
  framework: string;
  appDir: string;
  alias: string;
  routesFile: string;
  defaultPages: string[];
}

export function loadConfig(rootDir: string): ScaffoldConfig {
  const configPath = path.join(rootDir, "scaffold.config.json");
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, "utf-8"));
  }
  return {
    framework: "react-router-7",
    appDir: "app",
    alias: "~",
    routesFile: "app/routes.ts",
    defaultPages: ["list", "form", "detail", "preview"],
  };
}

export function validateName(name: string): string {
  const clean = name.trim().toLowerCase();
  if (!/^[a-z][a-z0-9-]*$/.test(clean)) {
    throw new Error(
      `Nama tidak valid: "${name}". Gunakan huruf kecil, angka, dan tanda hubung (contoh: order-item).`
    );
  }
  return clean;
}

export function toPascalCase(str: string): string {
  return str
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}

export function renderFromTpl(
  tplRelativePath: string,
  vars: Record<string, string>,
  options?: { noComments?: boolean }
): string {
  const tplFullPath = path.resolve(
    import.meta.dirname,
    "..",
    "templates",
    tplRelativePath
  );
  let raw = fs.readFileSync(tplFullPath, "utf-8");

  if (options?.noComments) {
    raw = raw.replace(/^\/\*\*[\s\S]*?\*\/\n?/, "");
  }

  for (const [key, value] of Object.entries(vars)) {
    raw = raw.replaceAll(`{{${key}}}`, value);
  }
  return raw;
}

export function writeFileSafe(
  targetPath: string,
  content: string,
  options: { dryRun?: boolean; force?: boolean }
) {
  const relPath = path.relative(process.cwd(), targetPath);
  const exists = fs.existsSync(targetPath);

  if (options.dryRun) {
    console.log(
      exists && !options.force
        ? `[DRY-RUN] LEWATI (sudah ada): ${relPath}`
        : `[DRY-RUN] TULIS: ${relPath}`
    );
    return;
  }

  if (exists && !options.force) {
    console.log(`⏭️  Lewati (sudah ada): ${relPath}`);
    return;
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, "utf-8");
  console.log(`✅ Dibuat: ${relPath}`);
}
```

#### 3.2. `tools/scaffold/src/cli.ts`
```ts
#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  loadConfig,
  renderFromTpl,
  toPascalCase,
  validateName,
  writeFileSafe,
} from "./utils.js";

type PagePreset = "list" | "form" | "detail" | "preview";

interface PageSpecConfig {
  route?: string;
  columns?: string[];
  fields?: string[];
  tabs?: string[];
}

const VALID_PRESETS: PagePreset[] = ["list", "form", "detail", "preview"];

const DEFAULT_COLUMNS = [
  { key: "name", label: "Nama" },
  { key: "status", label: "Status" },
  { key: "createdAt", label: "Dibuat" },
];

function parseFlags(args: string[]) {
  const flags = {
    dryRun: args.includes("--dry-run"),
    force: args.includes("--force"),
    noComments: args.includes("--no-comments"),
    pages: [] as PagePreset[],
  };

  const pagesIdx = args.indexOf("--pages");
  if (pagesIdx !== -1 && args[pagesIdx + 1]) {
    flags.pages = args[pagesIdx + 1]
      .split(",")
      .map((p) => p.trim() as PagePreset)
      .filter((p) => VALID_PRESETS.includes(p));
  }

  return flags;
}

function pluralize(moduleName: string): string {
  if (/(s|x|z|ch|sh)$/.test(moduleName)) return `${moduleName}es`;
  if (/[^aeiou]y$/.test(moduleName)) return `${moduleName.slice(0, -1)}ies`;
  return `${moduleName}s`;
}

// URL -> nama file konvensi flat routes (app/routes.ts tetap flatRoutes(), tidak diubah).
// Segmen non-terakhir diberi underscore escape agar halaman berdiri sendiri
// (tidak nested di bawah route lain yang tidak punya Outlet).
//   /sample-items      -> sample-items.ts
//   /sample-items/new  -> sample-items_.new.ts
//   /sample-items/:id  -> sample-items_.$id.ts
//   /inventory/adjust  -> inventory_.adjust.ts
function routePathToFileName(routePath: string): string {
  const segments = routePath.replace(/^\//, "").split("/").filter(Boolean);
  if (segments.length === 0) {
    throw new Error(`Route tidak valid: "${routePath}". Contoh: /order-items/:id/preview`);
  }

  return (
    segments
      .map((seg, i) => {
        const isParam = seg.startsWith(":");
        const name = isParam ? `$${seg.slice(1)}` : seg;
        const valid = isParam
          ? /^[a-zA-Z0-9]+$/.test(name.slice(1))
          : /^[a-z0-9][a-z0-9-]*$/.test(name);
        if (!valid) {
          throw new Error(
            `Segmen route tidak valid: "${seg}" di "${routePath}". Gunakan huruf kecil/angka/tanda hubung, atau :param.`
          );
        }
        return i < segments.length - 1 ? `${name}_` : name;
      })
      .join(".") + ".ts"
  );
}

function buildPresetVars(
  moduleName: string,
  title: string,
  permissions: string[],
  pageType: PagePreset,
  alias: string,
  pageConfig?: PageSpecConfig
): Record<string, string> {
  const Name = toPascalCase(moduleName);
  const Page = toPascalCase(pageType);
  const plural = pluralize(moduleName);
  const fields = pageConfig?.fields ?? ["name:text", "status:select"];
  const tabs = pageConfig?.tabs ?? ["info", "riwayat"];
  const updatePerm =
    permissions.find((p) => p.endsWith(".update")) ?? `${moduleName}.update`;

  const defaultRoutes: Record<PagePreset, string> = {
    list: `/${plural}`,
    form: `/${plural}/new`,
    detail: `/${plural}/:id`,
    preview: `/${plural}/:id/preview`,
  };

  const pageTitles: Record<PagePreset, string> = {
    list: `Daftar ${title}`,
    form: `Form ${title}`,
    detail: `Detail ${title}`,
    preview: `Pratinjau ${title}`,
  };

  const loaderReturns: Record<PagePreset, string> = {
    list: `return { items: [], permissions };`,
    form: `return { item: null, permissions };`,
    detail: `return { item: { id: params.id ?? "1", name: "${title} #1", status: "draft", createdAt: "-" }, permissions };`,
    preview: `return { item: { id: params.id ?? "1", name: "${title} #1", status: "draft", createdAt: "-" }, permissions };`,
  };

  const sectionsBodies: Record<PagePreset, string> = {
    list: `// Blok filter & tombol tambah (mengarah ke ${moduleName}-form)
export function ${Name}Filter(_data: ${Name}ListData) {
  return UI.Card("Filter & Pencarian");
}

// Blok tabel utama (kolom diambil dari COLUMNS di constant.ts)
export function ${Name}Table(data: ${Name}ListData) {
  return UI.Table().columns(COLUMNS).rows(data.items);
}`,
    form: `// Blok form input dengan field: ${fields.join(", ")}
export function ${Name}Form(data: ${Name}FormData) {
  return UI.Form(${JSON.stringify(fields)}, data.item);
}`,
    detail: `// Blok status bar di bagian atas halaman detail
export function ${Name}StatusBar(data: ${Name}DetailData) {
  return UI.StatusBar(data.item.status);
}

// Blok informasi utama & tab (${tabs.join(", ")})
export function ${Name}DetailTabs(data: ${Name}DetailData) {
  return UI.Tabs(${JSON.stringify(tabs)}, data.item);
}`,
    preview: `// Blok pratinjau dokumen siap cetak
export function ${Name}PreviewSheet(data: ${Name}PreviewData) {
  return UI.Card(\`Pratinjau ${title} #\${data.item.id}\`);
}`,
  };

  const importsMap: Record<PagePreset, string[]> = {
    list: [`${Name}Filter`, `${Name}Table`],
    form: [`${Name}Form`],
    detail: [`${Name}StatusBar`, `${Name}DetailTabs`],
    preview: [`${Name}PreviewSheet`],
  };

  const blocks = importsMap[pageType];
  const bodyCalls =
    pageType === "list"
      ? `      // 1) Filter di atas, tabel di bawah. Ganti UI.Grid(2) untuk dua kolom.\n      ${Name}Filter(data),\n      ${Name}Table(data),`
      : blocks.map((b) => `      ${b}(data),`).join("\n");

  return {
    name: moduleName,
    Name,
    title,
    page: pageType,
    Page,
    alias,
    plural,
    route: pageConfig?.route ?? defaultRoutes[pageType],
    pageTitle: pageTitles[pageType],
    updatePerm,
    loaderReturn: loaderReturns[pageType],
    sectionsBody: sectionsBodies[pageType],
    sectionImports: blocks.join(", "),
    bodyCalls,
  };
}

function generatePageFiles(
  rootDir: string,
  moduleName: string,
  pageType: PagePreset,
  options: {
    dryRun: boolean;
    force: boolean;
    noComments: boolean;
    title: string;
    permissions: string[];
    pageConfig?: PageSpecConfig;
  }
) {
  const cfg = loadConfig(rootDir);
  const appPath = path.join(rootDir, cfg.appDir);
  const modPageDir = path.join(appPath, "modules", moduleName, pageType);

  const vars = buildPresetVars(
    moduleName,
    options.title,
    options.permissions,
    pageType,
    cfg.alias,
    options.pageConfig
  );
  const routeFile = path.join(appPath, "routes", routePathToFileName(vars.route));

  writeFileSafe(
    path.join(modPageDir, "server.ts"),
    renderFromTpl("module/server.ts.tpl", vars, options),
    options
  );
  writeFileSafe(
    path.join(modPageDir, "sections.ts"),
    renderFromTpl("module/sections.ts.tpl", vars, options),
    options
  );
  writeFileSafe(
    routeFile,
    renderFromTpl("module/route.ts.tpl", vars, options),
    options
  );
}

function toColumns(columns?: string[]) {
  return (columns ?? DEFAULT_COLUMNS.map((c) => c.key)).map((c) => ({
    key: c,
    label: c.charAt(0).toUpperCase() + c.slice(1),
  }));
}

function runCatalog(rootDir: string) {
  const cfg = loadConfig(rootDir);
  const targets = [
    path.join(rootDir, cfg.appDir, "builder"),
    path.join(rootDir, cfg.appDir, "components"),
  ];

  console.log("\n📚 KATALOG BUILDER & KOMPONEN TERSEDIA:\n");
  for (const dir of targets) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir, { recursive: true }) as string[];
    for (const file of files) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const fullPath = path.join(dir, file);
      const content = fs.readFileSync(fullPath, "utf-8");
      const exports = [
        ...content.matchAll(/export\s+(?:function|const|class)\s+([A-Za-z0-9_]+)/g),
      ].map((m) => m[1]);
      if (exports.length > 0) {
        const importPath = `${cfg.alias}/${path
          .relative(path.join(rootDir, cfg.appDir), fullPath)
          .replace(/\.tsx?$/, "")}`;
        console.log(`• ${importPath}`);
        console.log(`  Exports: ${exports.join(", ")}`);
      }
    }
  }
}

async function main() {
  const rootDir = process.cwd();
  const args = process.argv.slice(2);
  const command = args[0];
  const flags = parseFlags(args);

  if (!command || command === "--help") {
    console.log(`
Penggunaan:
  npm run scaffold init                                    # Buat scaffold.config.json
  npm run scaffold module <nama> [--pages list,form,...]   # Buat modul lengkap
  npm run scaffold apply <file.spec.ts>                    # Generate dari file spec
  npm run scaffold page <modul> <preset>                   # Tambah 1 halaman ke modul
  npm run scaffold catalog                                 # Scan komponen di builder/ & components/

Opsi: --dry-run | --force | --no-comments

Catatan:
  - Rute terdaftar otomatis lewat konvensi flat routes di app/routes/
    (app/routes.ts tidak pernah diubah).
  - URL kustom per halaman bisa diatur lewat field "route" di file spec (perintah apply).
`);
    return;
  }

  if (command === "init") {
    const content = renderFromTpl("init/scaffold.config.json.tpl", {});
    writeFileSafe(path.join(rootDir, "scaffold.config.json"), content, flags);
    console.log(
      "\n💡 app/routes.ts tidak perlu diubah: scaffold mendaftarkan rute lewat konvensi flat routes."
    );
    return;
  }

  if (command === "module") {
    const moduleName = validateName(args[1] || "");
    const title = toPascalCase(moduleName);
    const cfg = loadConfig(rootDir);
    const pages = flags.pages.length > 0 ? flags.pages : (cfg.defaultPages as PagePreset[]);
    const permissions = [`${moduleName}.read`, `${moduleName}.create`, `${moduleName}.update`];

    const constantContent = renderFromTpl(
      "module/constant.ts.tpl",
      {
        name: moduleName,
        Name: title,
        title,
        alias: cfg.alias,
        plural: pluralize(moduleName),
        permissions: JSON.stringify(permissions),
        columns: JSON.stringify(DEFAULT_COLUMNS),
      },
      flags
    );
    writeFileSafe(
      path.join(rootDir, cfg.appDir, "modules", moduleName, "constant.ts"),
      constantContent,
      flags
    );

    for (const p of pages) {
      generatePageFiles(rootDir, moduleName, p, { ...flags, title, permissions });
    }
    return;
  }

  if (command === "apply") {
    const specRelPath = args[1];
    if (!specRelPath) {
      throw new Error("Sertakan path file spec. Contoh: npm run scaffold apply scaffold/order.spec.ts");
    }
    const specFullPath = path.resolve(rootDir, specRelPath);
    const imported = await import(pathToFileURL(specFullPath).href);
    const spec = imported.default;

    const moduleName = validateName(spec.module);
    const title = spec.title || toPascalCase(moduleName);
    const permissions: string[] = spec.permissions || [
      `${moduleName}.read`,
      `${moduleName}.create`,
      `${moduleName}.update`,
    ];
    const cfg = loadConfig(rootDir);
    const pages = (Object.keys(spec.pages || {}) as PagePreset[]).filter((p) =>
      VALID_PRESETS.includes(p)
    );
    const columns = toColumns(spec.pages?.list?.columns);

    const constantContent = renderFromTpl(
      "module/constant.ts.tpl",
      {
        name: moduleName,
        Name: toPascalCase(moduleName),
        title,
        alias: cfg.alias,
        plural: pluralize(moduleName),
        permissions: JSON.stringify(permissions),
        columns: JSON.stringify(columns),
      },
      flags
    );
    writeFileSafe(
      path.join(rootDir, cfg.appDir, "modules", moduleName, "constant.ts"),
      constantContent,
      flags
    );

    for (const p of pages) {
      generatePageFiles(rootDir, moduleName, p, {
        ...flags,
        title,
        permissions,
        pageConfig: spec.pages[p],
      });
    }
    return;
  }

  if (command === "page") {
    const moduleName = validateName(args[1] || "");
    const preset = (args[2] || "") as PagePreset;
    if (!VALID_PRESETS.includes(preset)) {
      throw new Error(`Preset harus salah satu dari: ${VALID_PRESETS.join(", ")}`);
    }
    const cfg = loadConfig(rootDir);
    const constantPath = path.join(rootDir, cfg.appDir, "modules", moduleName, "constant.ts");
    if (!fs.existsSync(constantPath)) {
      throw new Error(
        `Modul "${moduleName}" belum ada. Buat dulu modulnya:\n  npm run scaffold module ${moduleName}`
      );
    }
    const title = toPascalCase(moduleName);
    const permissions = [`${moduleName}.read`, `${moduleName}.create`, `${moduleName}.update`];

    generatePageFiles(rootDir, moduleName, preset, {
      ...flags,
      title,
      permissions,
    });
    return;
  }

  if (command === "catalog") {
    runCatalog(rootDir);
    return;
  }

  throw new Error(`Perintah tidak dikenal: "${command}". Jalankan dengan --help.`);
}

main();
```

---

### Langkah 4: Integrasi dengan `app/builder` & Registrasi Rute (Konvensi Flat Routes)

1. **Barrel Export `app/builder/index.ts`**:
   Barrel ini membuat `import * as UI from "~/builder"` pada template ter-resolve valid tanpa error TypeScript. Isi file (client-safe; `auth.ts` dan `api.ts` sengaja **tidak** diekspor karena server-only):

   ```ts
   // Barrel publik builder API (client-safe). auth.ts & api.ts sengaja tidak diekspor (server-only).
   export { createPage } from './page';
   export { block, type Block } from './node';
   export type { Crumb, Column, Field } from './types';

   export { Layout } from '~/components/core/blocks/layout';
   export { Card } from '~/components/core/blocks/card';
   export { Table } from '~/components/core/blocks/table';
   export { Grid } from '~/components/core/blocks/grid';
   export { Form } from '~/components/core/blocks/form';
   export { StatusBar } from '~/components/core/blocks/status-bar';
   export { Tabs } from '~/components/core/blocks/tabs';
   ```

   Blok `Form`, `StatusBar`, dan `Tabs` adalah blok baru (file `app/components/core/blocks/{form,status-bar,tabs}.ts` + view di `app/components/core/ui/`), juga di-export dari `app/components/core/index.ts`.

2. **Registrasi Rute — `app/routes.ts` TIDAK diubah**:
   `app/routes.ts` tetap memakai `flatRoutes()` dari `@react-router/fs-routes`. Rute modul terdaftar otomatis karena scaffold menulis file route mengikuti konvensi penamaan flat routes:

   | URL                         | File di `app/routes/`             |
   |-----------------------------|-----------------------------------|
   | `/sample-items`             | `sample-items.ts`                 |
   | `/sample-items/new`         | `sample-items_.new.ts`            |
   | `/sample-items/:id`         | `sample-items_.$id.ts`            |
   | `/sample-items/:id/preview` | `sample-items_.$id_.preview.ts`   |

   Underscore di akhir segmen (mis. `sample-items_`) adalah escape nesting: halaman berdiri sendiri dan tidak menjadi child dari halaman lain yang tidak punya `Outlet`. Nama modul dijamakkan otomatis (`box` → `boxes`, `category` → `categories`). Untuk URL kustom, field `route` pada file spec (`apply`) dipetakan otomatis ke nama file dengan aturan yang sama, misal `/inventory/adjust` → `inventory_.adjust.ts`.

---

### Langkah 5: Verifikasi & Pengujian

Jalankan perintah berikut untuk memastikan tool berjalan normal dan hasil generate lolos pengecekan tipe data:

```bash
# 1. Inisialisasi konfigurasi
npm run scaffold init

# 2. Cek katalog komponen yang terbaca dari app/builder & app/components
npm run scaffold catalog

# 3. Simulasi generate modul uji coba
npm run scaffold module sample-item -- --dry-run

# 4. Generate nyata & cek kompilasi TypeScript
npm run scaffold module sample-item
npx tsc --noEmit
```

*(Setelah verifikasi `tsc` sukses, hapus file uji coba `app/modules/sample-item` dan file rute flat-nya di `app/routes/sample-items*.ts` — `app/routes.ts` tidak pernah berubah).*
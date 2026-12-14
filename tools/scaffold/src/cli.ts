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

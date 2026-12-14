import fs from "node:fs";
import path from "node:path";

type Framework = "nextjs" | "rr7";

interface CliOptions {
  name: string;
  target: string;
  framework?: Framework;
  route?: string;
  title?: string;
  dryRun: boolean;
  force: boolean;
}

function toKebab(input: string): string {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

function toPascal(kebab: string): string {
  return kebab
    .split("-")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

function toCamel(pascal: string): string {
  return pascal ? pascal[0].toLowerCase() + pascal.slice(1) : pascal;
}

function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  let name = "";
  let target = process.cwd();
  let framework: Framework | undefined;
  let route: string | undefined;
  let title: string | undefined;
  let dryRun = false;
  let force = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--target" && args[i + 1]) {
      target = path.resolve(args[++i]);
    } else if (arg === "--framework" && args[i + 1]) {
      const val = args[++i];
      if (val !== "nextjs" && val !== "rr7") {
        throw new Error(`Framework tidak valid: ${val}. Gunakan "nextjs" atau "rr7".`);
      }
      framework = val;
    } else if (arg === "--route" && args[i + 1]) {
      route = args[++i].replace(/^\/+/, "");
    } else if (arg === "--title" && args[i + 1]) {
      title = args[++i];
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--force") {
      force = true;
    } else if (!arg.startsWith("-") && !name) {
      name = arg;
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }

  if (!name) {
    throw new Error("Nama modul wajib diisi. Contoh: pnpm gen:module partner");
  }

  return { name, target, framework, route, title, dryRun, force };
}

function detectFramework(targetDir: string): Framework {
  if (
    fs.existsSync(path.join(targetDir, "next.config.mjs")) ||
    fs.existsSync(path.join(targetDir, "next.config.ts")) ||
    fs.existsSync(path.join(targetDir, "next.config.js")) ||
    fs.existsSync(path.join(targetDir, "src/app"))
  ) {
    return "nextjs";
  }
  return "rr7";
}

function printHelp() {
  console.log(`
gen-module — Generator modul Modular + TS Builder

Usage:
  pnpm gen:module <nama-modul> [options]

Options:
  --target <dir>          Root proyek tujuan (default: cwd)
  --framework <nextjs|rr7> Target arsitektur (default: auto-detect)
  --route <path>          Sub-path route (default: <nama-modul>)
  --title <judul>         Judul halaman (default: PascalCase nama modul)
  --dry-run               Preview file tanpa menulis ke disk
  --force                 Timpa file jika sudah ada
  -h, --help              Tampilkan bantuan
`);
}

function buildNextJsFiles(kebab: string, pascal: string, camel: string, routePath: string, title: string) {
  const upper = kebab.replace(/-/g, "_").toUpperCase();
  const urlPath = `/${routePath}`;

  return [
    {
      relPath: `src/modules/${kebab}/constant.ts`,
      content: `import { z } from "zod";
import type { Column, Crumb, Field } from "@/builder/types";

export const ${upper}_API = {
  LIST: "/${kebab}/list",
  CREATE: "/${kebab}/create",
} as const;

export const BREADCRUMB: Crumb[] = [
  { label: "Dashboard", to: "/" },
  { label: "${title}", to: "${urlPath}" },
];

export const COLUMNS: Column[] = [
  { key: "name", label: "Nama" },
];

export const FIELDS: Field[] = [
  { name: "name", label: "Nama", type: "text", required: true },
];

export const Create${pascal}Schema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
});

export type ${pascal}Item = { id: number; name: string };
export type ${pascal}Data = { items: ${pascal}Item[]; permissions: string[] };
`,
    },
    {
      relPath: `src/modules/${kebab}/server.ts`,
      content: `"use server";

import { defineActions } from "@/builder/action";
import { getPermissions, hasPermission } from "@/builder/auth";
import { Create${pascal}Schema, type ${pascal}Data } from "./constant";

export async function load${pascal}Page(): Promise<${pascal}Data> {
  const permissions = await getPermissions();
  if (!hasPermission(permissions, "${kebab}.read")) {
    return { items: [], permissions };
  }

  // TODO: Ambil data dari Sequelize / api.get(...)
  return { items: [], permissions };
}

export const ${camel}Action = defineActions({
  "${kebab}-create": {
    can: "${kebab}.create",
    schema: Create${pascal}Schema,
    revalidate: "${urlPath}",
    run: async (data) => {
      // TODO: Simpan ke Sequelize / api.post(...)
      return { created: data };
    },
  },
});
`,
    },
    {
      relPath: `src/modules/${kebab}/sections.ts`,
      content: `"use client";

import * as UI from "@/builder";
import { COLUMNS, FIELDS, type ${pascal}Data } from "./constant";
import { ${camel}Action } from "./server";

export const ${pascal}Table = ({ items }: ${pascal}Data) =>
  UI.Card("Daftar ${title}")
    .action(
      UI.FormModal("Tambah")
        .can("${kebab}.create")
        .intent("${kebab}-create")
        .fields(FIELDS)
        .onSubmit(${camel}Action),
    )
    .body(UI.Table().columns(COLUMNS).rows(items));

export const ${pascal}Summary = ({ items }: ${pascal}Data) =>
  UI.Card("Ringkasan").body(UI.Stat("Total", items.length));
`,
    },
    {
      relPath: `src/modules/${kebab}/view.ts`,
      content: `"use client";

import * as UI from "@/builder";
import { BREADCRUMB, type ${pascal}Data } from "./constant";
import { ${pascal}Summary, ${pascal}Table } from "./sections";

export const ${pascal}View = UI.createPage<${pascal}Data>((data) =>
  UI.Layout("${title}")
    .breadcrumb(BREADCRUMB)
    .body(
      UI.Grid(2).body(
        ${pascal}Table(data),
        ${pascal}Summary(data),
      ),
    ),
);
`,
    },
    {
      relPath: `src/app/(main)/${routePath}/page.tsx`,
      content: `import { load${pascal}Page } from "@/modules/${kebab}/server";
import { ${pascal}View } from "@/modules/${kebab}/view";

export default async function ${pascal}Page() {
  const data = await load${pascal}Page();
  return <${pascal}View data={data} />;
}
`,
    },
  ];
}

function buildRr7Files(kebab: string, pascal: string, routePath: string, title: string) {
  const upper = kebab.replace(/-/g, "_").toUpperCase();
  const urlPath = `/${routePath}`;

  return [
    {
      relPath: `app/modules/${kebab}/constant.ts`,
      content: `import type { Column, Crumb, Field } from "~/builder/types";

export const ${upper}_API = {
  LIST: "/${kebab}/list",
  CREATE: "/${kebab}/create",
} as const;

export const BREADCRUMB: Crumb[] = [{ label: "${title}", to: "${urlPath}" }];

export const COLUMNS: Column[] = [{ key: "name", label: "Nama" }];

export const FIELDS: Field[] = [
  { name: "name", label: "Nama", type: "text", required: true },
];

export type ${pascal}Item = { id: number; name: string };
export type ${pascal}Data = { items: ${pascal}Item[]; permissions: string[] };
`,
    },
    {
      relPath: `app/modules/${kebab}/server.ts`,
      content: `import { api } from "~/builder/api";
import { getPermissions } from "~/builder/auth";
import { defineActions } from "~/builder/action";
import { ${upper}_API } from "./constant";

export const loader = async ({ request }: { request: Request }) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes("${kebab}.read")) {
    throw new Response("Tidak diizinkan", { status: 403 });
  }
  return { items: await api.get(request, ${upper}_API.LIST), permissions };
};

export const action = defineActions({
  "${kebab}-create": {
    can: "${kebab}.create",
    run: (request, data) => api.post(request, ${upper}_API.CREATE, data),
  },
});
`,
    },
    {
      relPath: `app/modules/${kebab}/sections.ts`,
      content: `import * as UI from "~/builder";
import { COLUMNS, FIELDS, type ${pascal}Data } from "./constant";

export const ${pascal}Table = ({ items }: ${pascal}Data) =>
  UI.Card("Daftar ${title}")
    .action(
      UI.FormModal("Tambah")
        .can("${kebab}.create")
        .intent("${kebab}-create")
        .fields(FIELDS),
    )
    .body(UI.Table().columns(COLUMNS).rows(items));

export const ${pascal}Summary = ({ items }: ${pascal}Data) =>
  UI.Card("Ringkasan").body(UI.Stat("Total", items.length));
`,
    },
    {
      relPath: `app/routes/${routePath}.ts`,
      content: `import * as UI from "~/builder";
import { BREADCRUMB, type ${pascal}Data } from "~/modules/${kebab}/constant";
import { ${pascal}Summary, ${pascal}Table } from "~/modules/${kebab}/sections";

export { loader, action } from "~/modules/${kebab}/server";

export default UI.createPage<${pascal}Data>((data) =>
  UI.Layout("${title}")
    .breadcrumb(BREADCRUMB)
    .body(
      UI.Grid(2).body(
        ${pascal}Table(data),
        ${pascal}Summary(data),
      ),
    ),
);
`,
    },
  ];
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const kebab = toKebab(opts.name);
  const pascal = toPascal(kebab);
  const camel = toCamel(pascal);
  const framework = opts.framework ?? detectFramework(opts.target);
  const routePath = opts.route ?? kebab;
  const title = opts.title ?? pascal;

  const files =
    framework === "nextjs"
      ? buildNextJsFiles(kebab, pascal, camel, routePath, title)
      : buildRr7Files(kebab, pascal, routePath, title);

  console.log(`[gen-module] framework=${framework} module=${kebab} target=${opts.target}`);

  for (const file of files) {
    const absPath = path.join(opts.target, file.relPath);
    const exists = fs.existsSync(absPath);

    if (exists && !opts.force) {
      console.log(`  SKIP (sudah ada): ${file.relPath}`);
      continue;
    }

    if (opts.dryRun) {
      console.log(`  DRY-RUN ${exists ? "OVERWRITE" : "CREATE"}: ${file.relPath}`);
      continue;
    }

    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, file.content, "utf8");
    console.log(`  ${exists ? "OVERWRITE" : "CREATE"}: ${file.relPath}`);
  }
}

try {
  main();
} catch (err: any) {
  console.error(`[gen-module] Error: ${err?.message || err}`);
  process.exit(1);
}

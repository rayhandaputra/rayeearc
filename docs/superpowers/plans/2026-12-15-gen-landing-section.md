# gen-landing-section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CLI yang membuat section landing-v2 baru (view + data + wiring) tanpa menyentuh landing lama.

**Architecture:** CLI `tools/gen-landing-section/cli.ts` mengikuti pola `tools/gen-module/cli.ts` (parse argumen, transform nama, tulis file, `--dry-run`/`--force`). Generator menulis 2 file baru (`ui/<name>.tsx`, `data/<name>.ts`) dan menyisipkan blok berpenanda ke `index.ts` dan `sections.ts` agar idempoten. Semua output memakai token `--pal-*` dan path aset `/kinau-landing-asset/`.

**Tech Stack:** TypeScript, Node `fs`/`path`, `tsx` runner, Vitest, pola builder `~/components/core` (`Core.Band`, `Core.Custom`).

## Global Constraints

- Nama wajib; kosong → `[gen-landing-section] Error: ...` + exit 1.
- `--tone` hanya `base|surface|navy`; default `base`.
- `--id` default nama kebab.
- `--compact` default false.
- `--module` default `landing-v2`.
- `--target` default `process.cwd()`.
- `--dry-run`: cetak aksi tanpa menulis.
- `--force`: timpa file yang ada dan ganti isi blok penanda.
- Tanpa `--force`: file ada → `SKIP`; blok penanda ada → `SKIP`.
- Penanda: `// gen-landing-section:<kind>:<name>` / `// /gen-landing-section:<kind>:<name>`.
- Path aset gambar: `/kinau-landing-asset/<file>`.
- Tidak mengubah `app/routes/landing.ts` atau file di `app/components/features/landing/` dan `app/modules/landing/`.
- Script npm: `gen:landing-section`.

---

## File Structure

- `tools/gen-landing-section/cli.ts` — CLI + generator logika (satu file, mengikuti `gen-module`).
- `tests/gen-landing-section.test.ts` — test Vitest untuk helper, parse argumen, render konten, idempotency.
- `package.json` — tambah script `gen:landing-section`.
- Output saat dijalankan (bukan dibuat saat implementasi): `app/components/features/landing-v2/ui/<name>.tsx`, `app/modules/landing-v2/data/<name>.ts`, edit `index.ts` dan `sections.ts`.

---

### Task 1: Helper nama dan parse argumen

**Files:**
- Create: `tools/gen-landing-section/cli.ts`
- Test: `tests/gen-landing-section.test.ts`

**Interfaces:**
- Produces: `toKebab(input: string): string`, `toPascal(kebab: string): string`, `toCamel(pascal: string): string`, `parseArgs(argv: string[]): CliOptions`, `type CliOptions`, `type BandTone = "base" | "surface" | "navy"`.

- [ ] **Step 1: Write failing test untuk helper nama**

```ts
import { describe, expect, it } from "vitest";
import {
  toKebab,
  toPascal,
  toCamel,
  parseArgs,
  type BandTone,
} from "../tools/gen-landing-section/cli";

describe("name helpers", () => {
  it("converts names", () => {
    expect(toKebab("Testimonial Section")).toBe("testimonial-section");
    expect(toKebab("faqItem")).toBe("faq-item");
    expect(toPascal("testimonial-section")).toBe("TestimonialSection");
    expect(toCamel("TestimonialSection")).toBe("testimonialSection");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: FAIL — module `../tools/gen-landing-section/cli` tidak ditemukan.

- [ ] **Step 3: Implement helper + type + parseArgs + guard main**

```ts
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export type BandTone = "base" | "surface" | "navy";

export interface CliOptions {
  name: string;
  target: string;
  module: string;
  tone: BandTone;
  id?: string;
  compact: boolean;
  dryRun: boolean;
  force: boolean;
}

export function toKebab(input: string): string {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

export function toPascal(kebab: string): string {
  return kebab
    .split("-")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

export function toCamel(pascal: string): string {
  return pascal ? pascal[0].toLowerCase() + pascal.slice(1) : pascal;
}

export function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  let name = "";
  let target = process.cwd();
  let moduleName = "landing-v2";
  let tone: BandTone = "base";
  let id: string | undefined;
  let compact = false;
  let dryRun = false;
  let force = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--target" && args[i + 1]) {
      target = path.resolve(args[++i]);
    } else if (arg === "--module" && args[i + 1]) {
      moduleName = toKebab(args[++i]);
    } else if (arg === "--tone" && args[i + 1]) {
      const val = args[++i];
      if (val !== "base" && val !== "surface" && val !== "navy") {
        throw new Error(`[gen-landing-section] Tone tidak valid: ${val}. Gunakan base, surface, atau navy.`);
      }
      tone = val;
    } else if (arg === "--id" && args[i + 1]) {
      id = args[++i];
    } else if (arg === "--compact") {
      compact = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--force") {
      force = true;
    } else if (!arg.startsWith("-") && !name) {
      name = arg;
    } else {
      throw new Error(`[gen-landing-section] Argumen tidak dikenal: ${arg}`);
    }
  }

  if (!name) {
    throw new Error("[gen-landing-section] Nama section wajib diisi. Contoh: npm run gen:landing-section testimonial");
  }

  const kebab = toKebab(name);
  return {
    name: kebab,
    target,
    module: moduleName,
    tone,
    id: id ?? kebab,
    compact,
    dryRun,
    force,
  };
}

function printHelp() {
  console.log(`
gen-landing-section — Generator section landing-v2 (Modular + TS Builder)

Usage:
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
`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  void opts;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    main();
  } catch (err: any) {
    console.error(`[gen-landing-section] Error: ${err?.message || err}`);
    process.exit(1);
  }
}
```

Guard ini wajib: test Vitest meng-import `cli.ts`. Tanpa guard, `main()` jalan saat import dan `process.exit(1)` membunuh test runner.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: PASS (3 tests helper).

- [ ] **Step 5: Commit**

```bash
git add tools/gen-landing-section/cli.ts tests/gen-landing-section.test.ts
git commit -m "feat(gen-landing-section): add name helpers and arg parsing"
```

---

### Task 2: Render konten file view dan data

**Files:**
- Modify: `tools/gen-landing-section/cli.ts`
- Modify: `tests/gen-landing-section.test.ts`

**Interfaces:**
- Consumes: `toKebab`, `toPascal`, `toCamel`, `parseArgs`, `CliOptions`, `BandTone` dari Task 1.
- Produces: `renderDataFile(name: string): string`, `renderViewFile(name: string): string`.

- [ ] **Step 1: Write failing test untuk render**

Tambahkan ke `tests/gen-landing-section.test.ts`:

```ts
import { renderDataFile, renderViewFile } from "../tools/gen-landing-section/cli";

describe("renderers", () => {
  it("renders data file", () => {
    const out = renderDataFile("testimonial");
    expect(out).toContain("export type TestimonialItem = {");
    expect(out).toContain("image?: string;");
    expect(out).toContain("export const TESTIMONIAL_DATA: TestimonialItem[] = [");
    expect(out).toContain("/kinau-landing-asset/");
  });

  it("renders view file", () => {
    const out = renderViewFile("testimonial-section");
    expect(out).toContain("export function TestimonialSectionView({ items }");
    expect(out).toContain("var(--pal-surface-elevated)");
    expect(out).toContain("item.image");
    expect(out).toContain('loading="lazy"');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: FAIL — `renderDataFile` tidak ditemukan.

- [ ] **Step 3: Implement renderers**

Tambahkan sebelum `function main()`:

```ts
export function renderDataFile(name: string): string {
  const pascal = toPascal(name);
  const upper = name.replace(/-/g, "_").toUpperCase();
  return `export type ${pascal}Item = {
  id: string;
  title: string;
  desc: string;
  image?: string;
};

export const ${upper}_DATA: ${pascal}Item[] = [
  {
    id: "item-1",
    title: "Judul item",
    desc: "Deskripsi singkat item.",
    image: "/kinau-landing-asset/company-kinau-logo.jpeg",
  },
];
`;
}

export function renderViewFile(name: string, module = "landing-v2"): string {
  const pascal = toPascal(name);
  return `import type { ${pascal}Item } from "~/modules/${module}/data/${name}";

export function ${pascal}View({ items }: { items: ${pascal}Item[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 space-y-3"
        >
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              className="aspect-[4/3] w-full rounded-2xl border border-[var(--pal-border)] object-cover"
              loading="lazy"
            />
          ) : null}
          <h3 className="text-lg font-extrabold text-[var(--pal-ink)]">{item.title}</h3>
          <p className="text-sm text-[var(--pal-muted)] leading-relaxed">{item.desc}</p>
        </article>
      ))}
    </div>
  );
}
`;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add tools/gen-landing-section/cli.ts tests/gen-landing-section.test.ts
git commit -m "feat(gen-landing-section): render view and data templates"
```

---

### Task 3: Sisip blok penanda ke index.ts dan sections.ts

**Files:**
- Modify: `tools/gen-landing-section/cli.ts`
- Modify: `tests/gen-landing-section.test.ts`

**Interfaces:**
- Consumes: `CliOptions`, `renderDataFile`, `renderViewFile` dari Task 1-2.
- Produces: `upsertBlock(source: string, marker: string, body: string, force: boolean): { content: string; changed: boolean }`.

- [ ] **Step 1: Write failing test untuk upsertBlock**

Tambahkan:

```ts
import { upsertBlock } from "../tools/gen-landing-section/cli";

describe("upsertBlock", () => {
  const marker = "export:testimonial";

  it("appends block when marker absent", () => {
    const r = upsertBlock("export { A } from \"./a\";\n", marker, "export { B } from \"./b\";\n", false);
    expect(r.changed).toBe(true);
    expect(r.content).toContain("// gen-landing-section:export:testimonial");
    expect(r.content).toContain("// /gen-landing-section:export:testimonial");
    expect(r.content).toContain("export { B } from \"./b\";");
  });

  it("skips existing block without force", () => {
    const first = upsertBlock("", marker, "line1\n", false).content;
    const r = upsertBlock(first, marker, "line2\n", false);
    expect(r.changed).toBe(false);
    expect(r.content).toBe(first);
  });

  it("replaces existing block with force", () => {
    const first = upsertBlock("", marker, "line1\n", false).content;
    const r = upsertBlock(first, marker, "line2\n", true);
    expect(r.changed).toBe(true);
    expect(r.content).toContain("line2");
    expect(r.content).not.toContain("line1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: FAIL — `upsertBlock` tidak ditemukan.

- [ ] **Step 3: Implement upsertBlock**

Tambahkan sebelum `main()`:

```ts
export function upsertBlock(
  source: string,
  marker: string,
  body: string,
  force: boolean,
): { content: string; changed: boolean } {
  const open = `// gen-landing-section:${marker}\n`;
  const close = `// /gen-landing-section:${marker}\n`;
  const block = `${open}${body}${close}`;

  if (source.includes(open)) {
    if (!force) return { content: source, changed: false };
    const start = source.indexOf(open);
    const end = source.indexOf(close, start) + close.length;
    return {
      content: source.slice(0, start) + block + source.slice(end),
      changed: true,
    };
  }

  const needsLeadingNewline = source.length > 0 && !source.endsWith("\n");
  return {
    content: `${source}${needsLeadingNewline ? "\n" : ""}${block}`,
    changed: true,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: PASS (8 tests).

- [ ] **Step 5: Commit**

```bash
git add tools/gen-landing-section/cli.ts tests/gen-landing-section.test.ts
git commit -m "feat(gen-landing-section): idempotent marker block insertion"
```

---

### Task 4: Orkestrasi generator + wiring main()

**Files:**
- Modify: `tools/gen-landing-section/cli.ts`
- Modify: `tests/gen-landing-section.test.ts`

**Interfaces:**
- Consumes: semua export Task 1-3.
- Produces: `generate(opts: CliOptions): string[]` — mengembalikan daftar log aksi (`CREATE`, `SKIP`, `OVERWRITE`, `DRY-RUN ...`); tidak throw kecuali modul tidak ditemukan.

- [ ] **Step 1: Write failing test untuk generate pada temp dir**

Tambahkan:

```ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generate, type CliOptions } from "../tools/gen-landing-section/cli";

function makeProject(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gls-"));
  const feature = path.join(root, "app/components/features/landing-v2");
  const moduleDir = path.join(root, "app/modules/landing-v2");
  fs.mkdirSync(feature, { recursive: true });
  fs.mkdirSync(moduleDir, { recursive: true });
  fs.writeFileSync(path.join(feature, "index.ts"), `export { A } from "./ui/a";\n`);
  fs.writeFileSync(
    path.join(moduleDir, "sections.ts"),
    `import * as Core from "~/components/core";\nimport * as Landing from "~/components/features/landing-v2";\n`,
  );
  return root;
}

describe("generate", () => {
  it("creates files and wiring", () => {
    const root = makeProject();
    const opts: CliOptions = {
      name: "testimonial",
      target: root,
      module: "landing-v2",
      tone: "surface",
      id: "testimoni",
      compact: true,
      dryRun: false,
      force: false,
    };
    const logs = generate(opts);
    expect(logs.some((l) => l.includes("CREATE: app/components/features/landing-v2/ui/testimonial.tsx"))).toBe(true);
    expect(logs.some((l) => l.includes("CREATE: app/modules/landing-v2/data/testimonial.ts"))).toBe(true);
    const sections = fs.readFileSync(path.join(root, "app/modules/landing-v2/sections.ts"), "utf8");
    expect(sections).toContain("Core.Band(\"surface\")");
    expect(sections).toContain(".compact()");
    expect(sections).toContain(".id(\"testimoni\")");
    expect(sections).toContain("Core.Custom(Landing.TestimonialView");
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("is idempotent and honors dry-run", () => {
    const root = makeProject();
    const opts: CliOptions = {
      name: "faq", target: root, module: "landing-v2", tone: "base",
      compact: false, dryRun: false, force: false,
    };
    generate(opts);
    const second = generate(opts);
    expect(second.every((l) => l.includes("SKIP"))).toBe(true);
    const before = fs.readFileSync(path.join(root, "app/modules/landing-v2/sections.ts"), "utf8");
    const dryOpts = { ...opts, name: "baru", dryRun: true };
    const dry = generate(dryOpts);
    expect(dry.every((l) => l.includes("DRY-RUN"))).toBe(true);
    expect(fs.readFileSync(path.join(root, "app/modules/landing-v2/sections.ts"), "utf8")).toBe(before);
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("errors on missing module", () => {
    const root = makeProject();
    const opts: CliOptions = {
      name: "faq", target: root, module: "missing", tone: "base",
      compact: false, dryRun: false, force: false,
    };
    expect(() => generate(opts)).toThrow(/Modul .* tidak ditemukan/);
    fs.rmSync(root, { recursive: true, force: true });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: FAIL — `generate` tidak ditemukan.

- [ ] **Step 3: Implement generate + main wiring**

Tambahkan sebelum `main()`:

```ts
export function generate(opts: CliOptions): string[] {
  const logs: string[] = [];
  const featureDir = path.join(opts.target, "app/components/features", opts.module);
  const moduleDir = path.join(opts.target, "app/modules", opts.module);

  if (!fs.existsSync(featureDir) || !fs.existsSync(moduleDir)) {
    throw new Error(`[gen-landing-section] Modul "${opts.module}" tidak ditemukan di ${opts.target}`);
  }

  const pascal = toPascal(opts.name);
  const upper = opts.name.replace(/-/g, "_").toUpperCase();
  const relView = `app/components/features/${opts.module}/ui/${opts.name}.tsx`;
  const relData = `app/modules/${opts.module}/data/${opts.name}.ts`;
  const relIndex = `app/components/features/${opts.module}/index.ts`;
  const relSections = `app/modules/${opts.module}/sections.ts`;
  const absView = path.join(opts.target, relView);
  const absData = path.join(opts.target, relData);
  const absIndex = path.join(opts.target, relIndex);
  const absSections = path.join(opts.target, relSections);

  const writeFile = (rel: string, abs: string, content: string) => {
    const exists = fs.existsSync(abs);
    if (exists && !opts.force) {
      logs.push(`  SKIP (sudah ada): ${rel}`);
      return;
    }
    if (opts.dryRun) {
      logs.push(`  DRY-RUN ${exists ? "OVERWRITE" : "CREATE"}: ${rel}`);
      return;
    }
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf8");
    logs.push(`  ${exists ? "OVERWRITE" : "CREATE"}: ${rel}`);
  };

  writeFile(relView, absView, renderViewFile(opts.name, opts.module));
  writeFile(relData, absData, renderDataFile(opts.name));

  const exportMarker = `export:${opts.name}`;
  const exportBody = `export { ${pascal}View } from "./ui/${opts.name}";\n`;
  const importMarker = `imports:${opts.name}`;
  const importBody = `import * as ${pascal}Data from "./data/${opts.name}";\n`;
  const sectionMarker = `section:${opts.name}`;
  const compactLine = opts.compact ? "\n    .compact()" : "";
  const sectionBody = `export const ${pascal}Section = () =>\n  Core.Band("${opts.tone}")${compactLine}\n    .id("${opts.id}")\n    .body(Core.Custom(Landing.${pascal}View, { items: ${pascal}Data.${upper}_DATA }));\n`;

  const patch = (rel: string, abs: string, marker: string, body: string) => {
    if (opts.dryRun) {
      logs.push(`  DRY-RUN PATCH: ${rel} [${marker}]`);
      return;
    }
    const source = fs.readFileSync(abs, "utf8");
    const result = upsertBlock(source, marker, body, opts.force);
    if (!result.changed) {
      logs.push(`  SKIP (blok ada): ${rel} [${marker}]`);
      return;
    }
    fs.writeFileSync(abs, result.content, "utf8");
    logs.push(`  PATCH: ${rel} [${marker}]`);
  };

  patch(relIndex, absIndex, exportMarker, exportBody);
  patch(relSections, absSections, importMarker, importBody);
  patch(relSections, absSections, sectionMarker, sectionBody);
  return logs;
}
```

Ganti `main()`:

```ts
function main() {
  const opts = parseArgs(process.argv.slice(2));
  console.log(`[gen-landing-section] module=${opts.module} section=${opts.name} target=${opts.target}`);
  for (const line of generate(opts)) console.log(line);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/gen-landing-section.test.ts`
Expected: PASS (11 tests).

- [ ] **Step 5: Commit**

```bash
git add tools/gen-landing-section/cli.ts tests/gen-landing-section.test.ts
git commit -m "feat(gen-landing-section): orchestrate file generation and wiring"
```

---

### Task 5: Script npm dan verifikasi akhir

**Files:**
- Modify: `package.json`

**Interfaces:**
- Consumes: `tools/gen-landing-section/cli.ts` dari Task 1-4.

- [ ] **Step 1: Tambah script**

Edit `package.json` scripts:

```json
"gen:landing-section": "tsx tools/gen-landing-section/cli.ts",
```

- [ ] **Step 2: Run full test suite**

Run: `npm test`
Expected: PASS (semua test, termasuk 11 test baru).

- [ ] **Step 3: Run typecheck**

Run: `npm run typecheck`
Expected: PASS, 0 error TypeScript.

- [ ] **Step 4: Smoke test dry-run pada project asli**

Run: `npm run gen:landing-section smoke-test --dry-run`
Expected: output `DRY-RUN CREATE` untuk 2 file dan `DRY-RUN PATCH` untuk 3 blok. Tidak ada file baru di disk.

- [ ] **Step 5: Verifikasi landing lama utuh**

Run: `git status --short app/routes/landing.ts app/modules/landing app/components/features/landing`
Expected: tidak ada perubahan baru dari tool.

- [ ] **Step 6: Commit**

```bash
git add package.json
git commit -m "chore: add gen:landing-section npm script"
```

---

## Self-Review Checklist

- [ ] Spec coverage: CLI, helper, render, idempotency, error, dry-run, force, image path, tidak ganggu landing lama — semua ada di Task 1-5.
- [ ] Placeholder scan: tidak ada TODO/TBD; semua code block lengkap.
- [ ] Type consistency: `CliOptions`, `BandTone`, `upsertBlock`, `generate`, `renderDataFile`, `renderViewFile` konsisten di semua task.

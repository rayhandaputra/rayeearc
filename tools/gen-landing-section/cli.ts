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

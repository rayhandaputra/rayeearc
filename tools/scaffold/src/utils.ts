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

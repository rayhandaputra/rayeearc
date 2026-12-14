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

// Spec modul: contoh template untuk `npm run scaffold apply <file>`.
// Salin file ini sebagai titik awal modul baru, mis. `scaffold/order-item.spec.ts`.
// Jalankan: npm run scaffold apply scaffold/supplier.spec.ts
export default {
  // Wajib: nama modul (kebab-case) — dipakai untuk folder modules/, tipe data, dan permission.
  module: "supplier",

  // Opsional: judul halaman (default: PascalCase dari `module`).
  title: "Supplier",

  // Opsional: default-nya [<module>.read, <module>.create, <module>.update].
  permissions: ["supplier.read", "supplier.create", "supplier.update"],

  // Halaman yang dibuat — kunci yang dikenal: "list" | "form" | "detail" | "preview".
  pages: {
    list: {
      // Opsional: URL kustom (default: /suppliers). Dipetakan otomatis ke
      // nama file flat-route, mis. /suppliers/approve -> suppliers_.approve.ts
      route: "/suppliers",
      // Opsional: kolom tabel list (string -> { key, label: Kapital }).
      // Default: name, status, createdAt.
      columns: ["name", "contact", "term"],
    },
    form: {
      // Opsional: field form, format "nama:tipe".
      // Default: ["name:text", "status:select"].
      fields: ["name:text", "contact:text", "term:select"],
    },
    detail: {
      // Opsional: URL kustom (default: /suppliers/:id).
      route: "/suppliers/:id",
      // Opsional: tab halaman detail (default: ["info", "riwayat"]).
      tabs: ["info", "riwayat"],
    },
    preview: {
      // Opsional: URL kustom (default: /suppliers/:id/preview).
      route: "/suppliers/:id/preview",
    },
  },
};

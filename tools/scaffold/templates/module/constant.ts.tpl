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

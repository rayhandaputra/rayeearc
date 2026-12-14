import type { Column, Crumb, Field } from '~/builder/types';

export const ORDER_API = {
  LIST: '/order/list',
  CREATE: '/order/create',
} as const;

export const BREADCRUMB: Crumb[] = [{ label: 'Pesanan', to: '/orders' }];

export const COLUMNS: Column[] = [
  { key: 'name', label: 'Nama' },
  { key: 'qty', label: 'Jumlah' },
];

export const FIELDS: Field[] = [
  { name: 'name', label: 'Nama', type: 'text', required: true },
  { name: 'qty', label: 'Jumlah', type: 'number', required: true },
];

export type Order = { name: string; qty: number };
export type OrderData = { orders: Order[]; permissions: string[] };

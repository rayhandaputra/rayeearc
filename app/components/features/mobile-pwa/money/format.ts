import type { TvBillItem } from './tv-health-types';

const MONTHS_SHORT_ID = [
  'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
  'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES',
];

export function formatIdr(value: number, hideAmounts = false): string {
  if (hideAmounts) return 'Rp ••••••';
  const abs = Math.abs(Math.round(value || 0));
  const formatted = abs.toLocaleString('id-ID');
  return value < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatSignedIdr(value: number, hideAmounts = false): string {
  if (hideAmounts) return 'Rp ••••••';
  if (value > 0) return `+${formatIdr(value, false)}`;
  return formatIdr(value, false);
}

export function formatActorDisplayName(name: string, memberLabel: string): string {
  if (!memberLabel || name.trim().toLowerCase() === memberLabel.trim().toLowerCase()) {
    return name;
  }
  return `${name} (${memberLabel})`;
}

export function isBillPaid(bill: TvBillItem): boolean {
  if (typeof bill.is_paid === 'boolean') return bill.is_paid;
  return bill.status !== undefined && bill.status !== 'unpaid';
}

export function getBillOwnerText(bill: TvBillItem): string {
  const exec = bill.executor_label || bill.holder_label || 'Keluarga';
  if (!bill.holder_user_id && exec !== 'Keluarga') {
    return `Keluarga · PJ: ${exec}`;
  }
  return `PJ: ${exec}`;
}

export function parseDueDateBadge(dueDate: string): { day: string; month: string } {
  const parts = (dueDate || '').split('-');
  if (parts.length !== 3) return { day: '--', month: '---' };
  const monthIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  return {
    day: parts[2].padStart(2, '0'),
    month: MONTHS_SHORT_ID[monthIdx] ?? '---',
  };
}

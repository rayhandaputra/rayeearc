import type { CalendarMonth, StatStripCard } from '~/components/shared/types';
import type { BillItem, BudgetItem, CategorySlice, TopSpend, Transaction, WeekFlow } from '~/components/features/finance/types';

export const MONTH: CalendarMonth = {
  label: 'Desember 2026',
  firstWeekday: 2,
  days: 31,
  today: 2,
};

export const FINANCE_STATS: StatStripCard[] = [
  { label: 'Sisa anggaran', value: 'Rp 2.440.000', note: '82% dari bulan lalu', highlight: true },
  {
    label: 'Pengeluaran bulan ini',
    value: 'Rp 3.180.000',
    note: '12% dari bulan lalu',
    trend: 'up',
  },
  {
    label: 'Tabungan bulan ini',
    value: 'Rp 1.500.000',
    note: '60% dari target',
    progress: 60,
  },
];

export const LEDGER_TABS = ['Transaksi', 'Tagihan', 'Berulang'];
export const LEDGER_FILTERS = ['Kategori', 'Akun', 'Anggota'];
export const SEARCH_PLACEHOLDER = 'Cari...';
export const SUMMARY_LABEL = 'Menampilkan 1–12 dari 48';
export const TOTAL_LABEL = 'Total terfilter: Rp 6.540.000';

export const TRANSACTIONS: Transaction[] = [
  { id: 'tr1', tanggal: '02 Des', keterangan: 'Belanja bulanan', anggota: 'Ibu', catatan: 'Supermarket', kategori: 'Makan', akun: 'Rekening', nominal: -1250000 },
  { id: 'tr2', tanggal: '02 Des', keterangan: 'Bensin', anggota: 'Ayah', kategori: 'Transport', akun: 'Dompet', nominal: -50000 },
  { id: 'tr3', tanggal: '01 Des', keterangan: 'Gaji', anggota: 'Ayah', kategori: 'Pemasukan', akun: 'Rekening', nominal: 8500000 },
  { id: 'tr4', tanggal: '01 Des', keterangan: 'Listrik', anggota: 'Ibu', kategori: 'Rumah tangga', akun: 'Rekening', nominal: -350000 },
  { id: 'tr5', tanggal: '30 Nov', keterangan: 'Makan siang', anggota: 'Ayah', catatan: 'Warung dekat kantor', kategori: 'Makan', akun: 'Dompet', nominal: -35000 },
  { id: 'tr6', tanggal: '30 Nov', keterangan: 'SPP sekolah', anggota: 'Ibu', kategori: 'Anak', akun: 'Rekening', nominal: -750000 },
  { id: 'tr7', tanggal: '29 Nov', keterangan: 'Nonton', anggota: 'Rani', kategori: 'Hiburan', akun: 'E-wallet', nominal: -120000 },
  { id: 'tr8', tanggal: '29 Nov', keterangan: 'Transfer ke tabungan', anggota: 'Ayah', kategori: 'Tabungan', akun: 'Rekening', nominal: -500000 },
  { id: 'tr9', tanggal: '28 Nov', keterangan: 'Parkir', anggota: 'Bima', kategori: 'Transport', akun: 'Dompet', nominal: -15000 },
  { id: 'tr10', tanggal: '28 Nov', keterangan: 'Apotek', anggota: 'Ibu', kategori: 'Lainnya', akun: 'E-wallet', nominal: -85000 },
  { id: 'tr11', tanggal: '28 Nov', keterangan: 'Internet', anggota: 'Ayah', kategori: 'Rumah tangga', akun: 'Rekening', nominal: -320000 },
  { id: 'tr12', tanggal: '27 Nov', keterangan: 'Jajan anak', anggota: 'Rani', kategori: 'Makan', akun: 'Dompet', nominal: -45000 },
];

export const CATEGORY_SLICES: CategorySlice[] = [
  { label: 'Makan', percent: 32, color: '#f97316' },
  { label: 'Rumah tangga', percent: 22, color: '#8b5cf6' },
  { label: 'Transport', percent: 18, color: '#22d3ee' },
  { label: 'Anak', percent: 12, color: '#3b82f6' },
  { label: 'Hiburan', percent: 10, color: '#ec4899' },
  { label: 'Lainnya', percent: 6, color: '#94a3b8' },
];

export const TOP_SPENDS: TopSpend[] = [
  { label: 'Belanja bulanan', amount: 'Rp 1.250.000' },
  { label: 'SPP sekolah', amount: 'Rp 750.000' },
  { label: 'Listrik', amount: 'Rp 350.000' },
];

export const DAILY_AMOUNTS = [
  350000, 1300000, 0, 65000, 350000, 120000, 45000,
  0, 230000, 320000, 78000, 750000, 35000, 145000,
  0, 95000, 210000, 45000, 500000, 62000, 130000,
  0, 88000, 240000, 51000, 175000, 45000, 100000,
  235000, 785000, 120000,
];

export const QUICK_HINT = 'Ketik cepat: makan siang 35rb dompet, lalu Enter';
export const QUICK_ACTIONS = ['+ Pengeluaran', '+ Pemasukan', 'Transfer', 'Scan struk'];

export const INSIGHT_BODY =
  'Pengeluaran Makan naik 12% dari bulan lalu, terbesar dari Belanja bulanan. ' +
  'Hiburan sudah memakai 90% anggaran. Tagihan listrik jatuh tempo 05 Des — sisakan Rp 350.000 di Rekening.';
export const INSIGHT_CHIPS = ['Ringkas bulan ini', 'Kenapa boros?'];

export const WEEK_FLOWS: WeekFlow[] = [
  { label: 'M1', masuk: 8500, keluar: 2100 },
  { label: 'M2', masuk: 950, keluar: 1250 },
  { label: 'M3', masuk: 1200, keluar: 980 },
  { label: 'M4', masuk: 600, keluar: 1400 },
];

export const BUDGETS: BudgetItem[] = [
  { label: 'Makan', percent: 64 },
  { label: 'Transport', percent: 45 },
  { label: 'Rumah tangga', percent: 82, warning: 'hampir habis' },
  { label: 'Anak dan sekolah', percent: 58 },
  { label: 'Hiburan', percent: 90, warning: 'hampir habis' },
];

export const BILLS: BillItem[] = [
  { tanggal: '05 Des', nama: 'Listrik', nominal: 'Rp 350.000' },
  { tanggal: '10 Des', nama: 'Internet', nominal: 'Rp 320.000' },
  { tanggal: '12 Des', nama: 'SPP sekolah', nominal: 'Rp 750.000' },
];

export type FinanceData = {
  permissions: string[];
};

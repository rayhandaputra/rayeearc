export type Transaction = {
  id: string;
  tanggal: string;
  keterangan: string;
  anggota: string;
  catatan?: string;
  kategori: string;
  akun: string;
  nominal: number;
};

export type CategorySlice = {
  label: string;
  percent: number;
  color: string;
};

export type TopSpend = {
  label: string;
  amount: string;
};

export type WeekFlow = {
  label: string;
  masuk: number;
  keluar: number;
};

export type BudgetItem = {
  label: string;
  percent: number;
  warning?: string;
};

export type BillItem = {
  tanggal: string;
  nama: string;
  nominal: string;
};

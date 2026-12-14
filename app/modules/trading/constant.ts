import type { ChecklistRow, StatStripCard } from '~/components/shared/types';
import type { EconEvent, FlowStep, JournalEntry, WatchlistItem, WeekStat } from '~/components/features/trading/types';

export const WEEK_LABEL = 'Pekan 48 · 30 Nov–6 Des';
export const WATCHLIST_LABEL = 'Watchlist utama';
export const SESSION_LABEL = 'Sesi: semua';
export const SESSION_MODES = ['Pra-sesi', 'Live', 'Review'];

export const FLOW_STEPS: FlowStep[] = [
  { label: 'Screening pekan', note: 'selasa 09.00', state: 'done' },
  { label: 'Profiling', note: 'sesuai Sesi', state: 'done' },
  { label: 'BIAS harian', note: 'sedang diisi', state: 'active' },
  { label: 'Checklist', note: 'belum', state: 'todo' },
  { label: 'Eksekusi', note: 'belum', state: 'todo' },
  { label: 'Jurnal dan review', note: 'belum', state: 'todo' },
];

export const TRADING_STATS: StatStripCard[] = [
  { label: 'BIAS hari ini', value: 'Belum diisi', note: '1 dari 9 instrumen', highlight: true },
  { label: 'Risiko hari ini', value: '1,0% dari modal', note: 'Batas harian 3%' },
  { label: 'Event berikutnya', value: '19.00 · CPI US', note: 'Dampak tinggi · 3 jam lagi' },
  { label: 'Disiplin hari ini', value: '8 / 12', note: 'checklist terpenuhi' },
];

export const WATCHLIST_TABS = ['Screening', 'Profil', 'Jurnal', 'Belajar'];
export const WATCHLIST_FILTERS = ['Pasar', 'Profil', 'Status'];
export const WATCHLIST_SORT = 'Skor tertinggi';
export const WATCHLIST_ADD = '+ Instrumen';
export const WATCHLIST_FOOTER = 'Menampilkan 1–10 dari 42 instrumen';
export const WATCHLIST_SUBMIT = 'Kirim terpilih ke BIAS harian';

export const WATCHLIST: WatchlistItem[] = [
  { id: 'w1', instrument: 'Instrumen A', market: 'Gold · XAUUSD', trend: 'up', profile: 'Range', level: 'Support 2.640', score: 9, bias: 'Bearish', starred: true },
  { id: 'w2', instrument: 'Instrumen B', market: 'Index · US30', trend: 'down', profile: 'Volatil', level: 'Resistance 44.120', score: 8, bias: 'Belum', starred: true },
  { id: 'w3', instrument: 'Instrumen C', market: 'Gold · XAUUSD', trend: 'flat', profile: 'Trending', level: 'Support 2.618', score: 7, bias: 'Bearish', starred: true },
  { id: 'w4', instrument: 'Instrumen D', market: 'Forex · EURUSD', trend: 'up', profile: 'Range', level: 'Resistance 1.0840', score: 6, bias: 'Belum', starred: false },
  { id: 'w5', instrument: 'Instrumen E', market: 'Crypto · BTCUSD', trend: 'down', profile: 'Volatil', level: 'Support 96.400', score: 5, bias: 'Bearish', starred: false },
  { id: 'w6', instrument: 'Instrumen F', market: 'Index · US30', trend: 'flat', profile: 'Trending', level: 'Resistance 44.380', score: 4, bias: 'Belum', starred: false },
  { id: 'w7', instrument: 'Instrumen G', market: 'Forex · GBPUSD', trend: 'up', profile: 'Range', level: 'Support 1.2640', score: 9, bias: 'Bearish', starred: false },
  { id: 'w8', instrument: 'Instrumen H', market: 'Crypto · ETHUSD', trend: 'down', profile: 'Volatil', level: 'Support 3.180', score: 8, bias: 'Belum', starred: false },
  { id: 'w9', instrument: 'Instrumen I', market: 'Gold · XAUUSD', trend: 'flat', profile: 'Trending', level: 'Support 2.602', score: 7, bias: 'Belum', starred: false },
];

export const BIAS_INSTRUMENT = 'Instrumen C';
export const BIAS_DIRECTIONS = ['Bullish', 'Bearish', 'Netral'];
export const BIAS_REASON_LABEL = 'Alasan';
export const BIAS_REASON_PLACEHOLDER = 'Struktur, level, konteks news';
export const BIAS_FIELDS = [
  { label: 'Level batal', placeholder: 'XXXX' },
  { label: 'Area target', placeholder: 'XXXX' },
];
export const BIAS_CONFIDENCE = 'Keyakinan';
export const BIAS_ACTION = 'Simpan BIAS';
export const BIAS_FOOTNOTE = 'Catatan analisis pribadi, bukan sinyal.';

export const ECON_BADGE = 'hari ini';
export const ECON_EVENTS: EconEvent[] = [
  { time: '19.00', name: 'CPI US berdampak tinggi', impact: 'Tinggi' },
  { time: '20.30', name: 'Crude oil inventories', impact: 'Sedang' },
  { time: '23.00', name: 'FOMC minutes', impact: 'Rendah' },
];

export const QUICK_HINT = 'Ketik cepat: Instrumen C long, SL XXXX, TP 1:2, lalu Enter';
export const QUICK_ACTIONS = ['+ Entry jurnal', '+ BIAS', '+ Catatan', 'Lampir chart'];

export const CHECKLIST_TITLE = 'Checklist sebelum entry';
export const CHECKLIST: ChecklistRow[] = [
  { text: 'BIAS harian sudah diisi', checked: true },
  { text: 'Selaras dengan tren pekan', checked: true },
  { text: 'Tidak ada event tinggi 30 menit ke depan', checked: false },
  { text: 'Level batal dan target jelas', checked: false },
  { text: 'Risiko sesuai batas', checked: false },
  { text: 'Kondisi emosi stabil', checked: false },
];

export const RISK_FIELDS = [
  { label: 'Modal', placeholder: 'Rp 10.000.000' },
  { label: 'Risiko per trade', placeholder: '1%' },
  { label: 'Jarak stop', placeholder: 'XX poin' },
  { label: 'Rasio target', placeholder: '1:2' },
];
export const RISK_RESULT_LABEL = 'Ukuran posisi';
export const RISK_RESULT_VALUE = '0,50 lot';
export const RISK_FOOTNOTE = 'Risiko Rp 100.000 · target Rp 200.000';

export const JOURNAL_LINK = 'Lihat jurnal';
export const JOURNAL: JournalEntry[] = [
  { date: '02 Des', title: 'Instrumen C · Long', result: '+2,1 R', positive: true },
  { date: '01 Des', title: 'Instrumen A · Short', result: '−1,0 R', positive: false },
  { date: '30 Nov', title: 'Instrumen B · Long', result: '+1,5 R', positive: true },
];

export const WEEK_STATS_TITLE = 'Statistik pekan ini';
export const WEEK_STATS: WeekStat[] = [
  { label: 'Win rate', value: '62%' },
  { label: 'Rata-rata R', value: '0,8' },
  { label: 'Trade', value: '18' },
  { label: 'Disiplin', value: '83%' },
];
export const WEEK_BARS = [5, 3, 7, 4, 6];

export type TradingData = {
  permissions: string[];
};

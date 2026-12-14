import type { BriefMetric, CalendarMonth } from '~/components/shared/types';
import type { BarItem, BiasEntry, CalendarEvent, DomainItem, IrisSegment, MilestonePoint, QuickNote, ReminderGroup, TaskItem } from '~/components/features/dashboard/types';

export type Greeting = {
  stamp: string;
  heading: string;
  body: string;
  footnote: string;
};

export const GREETING: Greeting = {
  stamp: 'Selasa, 1 Desember 2026 · 17:54 WIB',
  heading: 'Selamat sore.',
  body: 'Berikutnya Maghrib pukul 18.04. Setelah itu minum segelas air, lalu rapikan tugas untuk besok.',
  footnote: 'Semua angka dan jadwal di mockup ini hanya contoh.',
};

export const ANALYSIS_PROMPTS = [
  'Summarize',
  'Explain key comparisons',
  'Describe top funds',
];

export const IRIS_SEGMENTS: IrisSegment[] = [
  { label: 'Cash', percent: 19.4, color: '#f97316' },
  { label: 'Other', percent: 14.2, color: '#ec4899' },
  { label: 'Convertibles', percent: 22.1, color: '#22d3ee' },
  { label: 'Preferred Stock', percent: 17.8, color: '#3b82f6' },
  { label: 'Domestic Stock', percent: 13.45, color: '#cbd5e1' },
  { label: 'Foreign Stock', percent: 12.17, color: '#94a3b8' },
];

export const MILESTONES: MilestonePoint[] = [
  { label: '240', value: 240 },
  { label: '379', value: 379 },
  { label: '482', value: 482 },
  { label: '792', value: 792 },
];

export const FOCUS_SESSIONS: BarItem[] = [
  { label: 'Senin', value: 6, color: '#f97316' },
  { label: 'Selasa', value: 4, color: '#3b82f6' },
  { label: 'Rabu', value: 8, color: '#ec4899' },
  { label: 'Kamis', value: 3, color: '#94a3b8' },
  { label: 'Jumat', value: 5, color: '#22d3ee' },
];

export const BIAS_ITEMS: BiasEntry[] = [
  {
    domain: 'Trading',
    subject: 'XAUUSD',
    status: 'Belum diisi',
    note: 'Cek kalender news sebelum entry',
  },
];

export const DOMAINS: DomainItem[] = [
  { key: 'Trading', label: 'Trading' },
  { key: 'Kantor', label: 'Kantor' },
  { key: 'Uang', label: 'Uang' },
  { key: 'Ibadah', label: 'Ibadah' },
  { key: 'Fokus', label: 'Fokus' },
  { key: 'Agenda', label: 'Agenda' },
  { key: 'Habit', label: 'Habit' },
  { key: 'Ide', label: 'Ide' },
];

export const BRIEF_METRICS: BriefMetric[] = [
  { label: 'Task', done: 2, total: 5, color: '#38bdf8' },
  { label: 'Fokus', done: 3, total: 8, color: '#8b5cf6' },
  { label: 'Minum', done: 4, total: 8, color: '#22d3ee' },
];

export const BRIEF_SUGGESTION =
  'Mulai sesi fokus ke-4 sebelum Maghrib pukul 18.04, lalu minum segelas air.';

export const FINANCE_METRICS: BriefMetric[] = [
  { label: 'Tagihan', done: 1, total: 3, color: '#f59e0b' },
  { label: 'Anggaran', done: 2, total: 5, color: '#38bdf8' },
  { label: 'Tabungan', done: 6, total: 10, color: '#34d399' },
];

export const FINANCE_SUGGESTION =
  'Cek sisa anggaran, tagihan terdekat, dan kalender pengeluaran keluarga bulan ini.';

export const KANTOR_TASKS: TaskItem[] = [
  {
    id: 't1',
    title: 'Sinkron status yudisium ke feeder',
    project: 'SIAKAD',
    status: 'Proses',
    priority: 'Tinggi',
    due: 'Hari ini',
  },
  {
    id: 't2',
    title: 'Review temuan PR modul order',
    project: 'Bullseye',
    status: 'Todo',
    priority: 'Sedang',
    due: 'Besok',
  },
  {
    id: 't3',
    title: 'Perbaiki pipeline deploy staging',
    project: 'GitLab CI',
    status: 'Menunggu',
    priority: 'Tinggi',
    due: 'Rab',
  },
  {
    id: 't4',
    title: 'Rapikan catatan audit builder',
    project: 'RayeeArc',
    status: 'Selesai',
    priority: 'Rendah',
    due: 'Sen',
  },
];

export const QUICK_NOTES: QuickNote[] = [
  { id: 'n1', text: 'Riset palet warna untuk redesign SIAKAD', tag: 'portofolio', pinned: true },
  { id: 'n2', text: 'Backup workspace otomatis jam 21.00', tag: 'rencana', pinned: false },
  { id: 'n3', text: 'Coba pola builder untuk halaman laporan', tag: 'lainnya', pinned: false },
];

export const CALENDAR_MONTH: CalendarMonth = {
  label: 'Desember 2026',
  firstWeekday: 1,
  days: 31,
  today: 1,
};

export const CALENDAR_EVENTS: CalendarEvent[] = [
  { id: 'e1', date: '2026-12-01', time: '16.00', title: 'Review sprint SIAKAD', kind: 'Meeting' },
  { id: 'e2', date: '2026-12-03', time: '09.00', title: 'Deploy staging rilis', kind: 'Meeting' },
  { id: 'e3', date: '2026-12-05', time: '20.00', title: 'Tagihan listrik', kind: 'Tagihan' },
  { id: 'e4', date: '2026-12-07', time: '19.00', title: 'Makan malam keluarga', kind: 'Keluarga' },
];

export type DashboardData = {
  reminders: ReminderGroup[];
  totalAssets: string;
  permissions: string[];
};

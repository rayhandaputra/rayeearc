import type { ChecklistRow, StatStripCard, WaitingRow } from '~/components/shared/types';
import type { DeadlineRow, FocusDay, ProjectRow, RecapRow, TaskRow, TimelineBlock } from '~/components/features/work/types';

export const DATE_LABEL = 'Kamis, 3 Des 2026';
export const PROJECT_LABEL = 'Semua proyek';
export const VIEW_MODES = ['Daftar', 'Papan', 'Fokus'];
export const TIMELINE_NOTE = 'Dz = ibadah';

export const TIMELINE: TimelineBlock[] = [
  { label: 'Rencana', from: 8, to: 8.5, kind: 'plan' },
  { label: 'Fokus', from: 8.5, to: 10, kind: 'focus' },
  { label: 'Meeting', from: 10, to: 11, kind: 'meeting' },
  { label: 'Fokus', from: 11, to: 12, kind: 'focus' },
  { label: 'Dz', from: 12, to: 12.4, kind: 'worship' },
  { label: 'Istirahat', from: 12.4, to: 13.4, kind: 'break', planned: true },
  { label: 'Fokus (rencana)', from: 13.4, to: 15.4, kind: 'focus', planned: true },
  { label: 'Meeting', from: 15.4, to: 16.4, kind: 'meeting', planned: true },
  { label: 'Fokus (rencana)', from: 16.4, to: 17.4, kind: 'focus', planned: true },
  { label: 'Review', from: 17.4, to: 18, kind: 'plan', planned: true },
];

export const WORK_STATS: StatStripCard[] = [
  { label: 'Selesai hari ini', value: '4 / 8 tugas', note: '50% dari rencana', highlight: true },
  { label: 'Sedang dikerjakan', value: 'Perbaiki bug modul', note: 'sejak 13.00 · 45 menit' },
  { label: 'Tenggat dekat', value: '3 tugas', note: '1 terlambat' },
  { label: 'Fokus hari ini', value: '135 menit', note: '3 sesi · target 240' },
];

export const TASK_TABS = ['Hari ini', 'Minggu ini', 'Menunggu', 'Selesai'];
export const TASK_FILTERS = ['Proyek', 'Prioritas', 'Status'];
export const TASK_SORT = 'Tenggat';
export const TASK_ADD = '+ Tugas';
export const TASK_FOOTER = '12 tugas · 2 dipilih';
export const TASK_ACTIONS = ['Ubah status', 'Pindah ke besok'];

export const TASKS: TaskRow[] = [
  { id: 't1', title: 'Kirim laporan mingguan', sub: 'Checklist 3/3 · est. 1 jam', project: 'Proyek A', priority: 'Tinggi', status: 'Selesai', due: 'Hari ini', done: true },
  { id: 't2', title: 'Review revisi', sub: 'Checklist 2/2 · est. 1 jam', project: 'Proyek B', priority: 'Sedang', status: 'Selesai', due: 'Hari ini', done: true },
  { id: 't3', title: 'Perbaiki bug modul', sub: 'Checklist 1/4 · est. 2 jam', project: 'Proyek C', priority: 'Tinggi', status: 'Proses', due: 'Hari ini' },
  { id: 't4', title: 'Siapkan bahan rapat', sub: 'Checklist 0/3 · est. 1 jam', project: 'Proyek A', priority: 'Tinggi', status: 'Todo', due: 'Hari ini' },
  { id: 't5', title: 'Balas email klien', sub: 'Checklist 0/2 · est. 30 mnt', project: 'Proyek B', priority: 'Sedang', status: 'Todo', due: 'Hari ini' },
  { id: 't6', title: 'Update dokumentasi', sub: 'Checklist 1/5 · est. 2 jam', project: 'Proyek C', priority: 'Sedang', status: 'Menunggu', due: 'Besok' },
  { id: 't7', title: 'Cek antrean job', sub: 'Checklist 0/2 · est. 30 mnt', project: 'Proyek A', priority: 'Rendah', status: 'Todo', due: 'Besok' },
  { id: 't8', title: 'Rapikan backlog', sub: 'Checklist 0/4 · est. 1 jam', project: 'Proyek B', priority: 'Rendah', status: 'Todo', due: '05 Des' },
];

export const POMODORO_TASK = 'Perbaiki bug modul';
export const POMODORO_CONFIG = '25 / 5 / 15';
export const POMODORO_SUMMARY = 'Fokus hari ini 135 menit';
export const POMODORO_FOOTNOTE =
  'Jeda otomatis saat kuota ibadah berikutnya: Ashar 12.04. Pengingat ringan diahan selama fokus.';

export const DEADLINE_BADGE = '7 hari';
export const DEADLINES: DeadlineRow[] = [
  { period: 'Lewat 1h', title: 'Judul tugas terlambat', badge: 'Terlambat', tone: 'late' },
  { period: 'Hari ini', title: 'Judul tugas tenggat hari ini', badge: 'Hari ini', tone: 'today' },
  { period: '05 Des', title: 'Judul tugas berikutnya', badge: '2 hari', tone: 'soon' },
];

export const QUICK_HINT = 'Tambah tugas: judul #proyek !prioritas @tenggat, lalu Enter';
export const QUICK_ACTIONS = ['+ Tugas', '+ Catatan ide', 'Mulai fokus', 'Rekap hari ini'];

export const ACTIVE_CHECKLIST_TITLE = 'Checklist tugas aktif';
export const ACTIVE_CHECKLIST_TASK = 'Perbaiki bug modul';
export const ACTIVE_CHECKLIST_ADD = '+ Tambah langkah';
export const ACTIVE_CHECKLIST: ChecklistRow[] = [
  { text: 'Langkah pertama', checked: true },
  { text: 'Langkah kedua', checked: true },
  { text: 'Langkah ketiga', checked: false },
  { text: 'Langkah keempat', checked: false },
];

export const WAITING_TITLE = 'Menunggu pihak lain';
export const WAITING: WaitingRow[] = [
  { title: 'Judul tugas yang menunggu', who: 'Nama · 2 hari' },
  { title: 'Judul tugas yang tertahan', who: 'Nama · 1 hari' },
];

export const PROJECTS_TITLE = 'Proyek berjalan';
export const PROJECTS: ProjectRow[] = [
  { name: 'Proyek A', done: 6, total: 10 },
  { name: 'Proyek B', done: 3, total: 8 },
  { name: 'Proyek C', done: 5, total: 5 },
];

export const RECAP_FORMAT = 'Format standup';
export const RECAP_ACTION = 'Salin untuk laporan kantor';
export const RECAP: RecapRow[] = [
  { label: 'Selesai', text: 'judul tugas pertama' },
  { label: 'Selesai', text: 'judul tugas kedua' },
  { label: 'Berikutnya', text: 'judul tugas besok' },
];

export const FOCUS_DAYS: FocusDay[] = [
  { label: 'Sen', minutes: 90 },
  { label: 'Sel', minutes: 120 },
  { label: 'Rab', minutes: 45 },
  { label: 'Kam', minutes: 135 },
  { label: 'Jum', minutes: 60 },
  { label: 'Sab', minutes: 0 },
  { label: 'Min', minutes: 0 },
];

export type WorkData = {
  permissions: string[];
};

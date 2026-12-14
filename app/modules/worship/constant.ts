import type { ProgressRow } from '~/components/core/types';
import type { StatStripCard, WaitingRow } from '~/components/shared/types';
import type { DuaRow, HabitRow, HijriEvent, PrayerTime } from '~/components/features/worship/types';

export const DATE_LABEL = 'Kamis, 3 Des 2026 · 12 Jumadal Ula 1448 H';
export const LOCATION_LABEL = 'Kota · metode Kemenag';
export const PERIOD_VIEWS = ['Hari ini', 'Pekan ini', 'Bulan ini'];

export const PRAYER_NOTE = 'Dihitung otomatis, cocokkan dengan jadwal masjid setempat.';
export const PRAYER_TIMES: PrayerTime[] = [
  { name: 'Subuh', time: '04.12', state: 'done' },
  { name: 'Dhuha', time: '06.15', state: 'done' },
  { name: 'Dzuhur', time: '11.58', state: 'now' },
  { name: 'Ashar', time: '15.15', state: 'next' },
  { name: 'Maghrib', time: '17.48', state: 'todo' },
  { name: 'Isya', time: '19.00', state: 'todo' },
];

export const WORSHIP_STATS: StatStripCard[] = [
  { label: 'Sholat berikutnya', value: 'Ashar 15.15', note: '3 jam 17 menit lagi', highlight: true },
  { label: 'Sholat wajib tepat waktu', value: '5 / 5 hari ini', note: 'beruntun 12 hari' },
  { label: 'Tilawah hari ini', value: '3 / 5 halaman', note: 'target harian' },
  { label: 'Dzikir pagi dan petang', value: '1 / 2', note: 'tasbih hari ini 214' },
];

export const DUA_TABS = ['Doa', 'Catatan ilmu', 'Hafalan', 'Kajian'];
export const DUA_ADD = '+ Doa';
export const DUA_FILTERS = ['Kategori', 'Hafalan', '★ Favorit'];
export const DUA_SORT = 'Terbaru';
export const DUA_FOOTER = '24 doa · 3 favorit';
export const DUA_ACTIONS = ['Mode hafalan', 'Ekspor'];

export const DUAS: DuaRow[] = [
  { id: 'd1', title: 'Doa pagi dan petang', lastRead: 'Dibaca terakhir: hari ini', category: 'Pagi dan petang', source: 'HR XXXX', memorization: 'Hafal', favorite: true },
  { id: 'd2', title: 'Doa sebelum tidur', lastRead: 'Dibaca terakhir: hari ini', category: 'Sebelum tidur', source: 'HR XXXX', memorization: 'Hafal', favorite: true },
  { id: 'd3', title: 'Doa bangun tidur', lastRead: 'Dibaca terakhir: kemarin', category: 'Harian', source: 'HR XXXX', memorization: 'Hafal', favorite: true },
  { id: 'd4', title: 'Doa masuk rumah', lastRead: 'Dibaca terakhir: 2 hari lalu', category: 'Harian', source: 'HR XXXX', memorization: 'Menghafal', favorite: false },
  { id: 'd5', title: 'Doa keluar rumah', lastRead: 'Dibaca terakhir: 2 hari lalu', category: 'Harian', source: 'HR XXXX', memorization: 'Menghafal', favorite: false },
  { id: 'd6', title: 'Doa sebelum makan', lastRead: 'Dibaca terakhir: kemarin', category: 'Makan', source: 'HR XXXX', memorization: 'Hafal', favorite: false },
  { id: 'd7', title: 'Doa naik kendaraan', lastRead: 'Dibaca terakhir: 5 hari lalu', category: 'Perjalanan', source: 'QS X:XX', memorization: 'Baru', favorite: false },
  { id: 'd8', title: 'Doa memohon ilmu', lastRead: 'Dibaca terakhir: hari ini', category: 'Ilmu', source: 'QS X:XX', memorization: 'Menghafal', favorite: false },
];

export const COMPOSER_ASIDE = 'Doa memohon ilmu';
export const COMPOSER_FIELDS = [
  { label: 'Judul', placeholder: 'Judul doa' },
  { label: 'Teks Arab', placeholder: 'Tempel atau tulis teks Arab', rows: 3 },
  { label: 'Latin dan arti', placeholder: 'Cara baca dan terjemahan', rows: 2 },
  { label: 'Sumber', placeholder: 'Ayat atau hadits' },
  { label: 'Kategori', placeholder: 'Harian' },
];
export const COMPOSER_CHECKS = ['Sudah hafal', 'Ingatkan'];
export const COMPOSER_ACTION = 'Simpan doa';
export const COMPOSER_FOOTNOTE = 'Salin teks dari sumber yang bisa dirujuk, lalu isi.';

export const HIJRI_BADGE = 'terdekat';
export const HIJRI_EVENTS: HijriEvent[] = [
  { date: 'Sen, Kam', name: 'Puasa sunnah pekanan', note: 'tiap pekan' },
  { date: '13 Bulan', name: 'Ayyamul Bidh', note: '5 hari lagi' },
  { date: '27 Bulan', name: 'Hari penting berikutnya', note: '9 hari lagi' },
];

export const QUICK_HINT = 'Tulis cepat: judul doa atau faedah ilmu, lalu Enter';
export const QUICK_ACTIONS = ['+ Doa', '+ Catatan ilmu', 'Mulai dzikir', 'Muhasabah malam'];

export const HABIT_TITLE = 'Habit islami hari ini';
export const HABIT_ADD = '+ Tambah habit';
export const HABITS: HabitRow[] = [
  { text: 'Sholat wajib tepat waktu', streak: '12 hari', checked: true },
  { text: 'Sholat Dhuha', streak: '8 hari', checked: true },
  { text: 'Dzikir pagi', streak: '15 hari', checked: true },
  { text: 'Sholat rawatib', streak: '4 hari', checked: false },
  { text: 'Tilawah', streak: '6 hari', checked: false },
  { text: 'Dzikir petang', streak: '9 hari', checked: false },
  { text: 'Sedekah', streak: '3 hari', checked: false },
  { text: 'Muhasabah malam', streak: '5 hari', checked: false },
];

export const TASBIH_PRESET = 'Sholawat';
export const TASBIH_TARGET = 'target 100 · hari ini 33';
export const TASBIH_CHIPS = ['Subhanallah', 'Alhamdulillah', 'Allahu akbar'];

export const TILAWAH_TITLE = 'Tilawah dan hafalan';
export const TILAWAH_ROWS: ProgressRow[] = [
  { label: 'Tilawah hari ini', right: '3/5 halaman', percent: 60 },
  { label: 'Hafalan baru', right: 'Surah · ayat 4–10', percent: 45 },
];
export const TILAWAH_FOOTNOTE = 'Murojaah jatuh tempo: 2 setoran';
export const TILAWAH_ACTION = 'Mulai';

export const FASTING_TITLE = 'Puasa dan qadha';
export const FASTING: WaitingRow[] = [
  { title: 'Puasa Senin Kamis', who: 'tiap pekan' },
  { title: 'Ayyamul Bidh 13–15', who: '5 hari lagi' },
  { title: 'Qadha puasa', who: '2 hari' },
];

export type WorshipData = {
  permissions: string[];
};

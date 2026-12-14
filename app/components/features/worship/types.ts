export type PrayerTime = {
  name: string;
  time: string;
  state: 'done' | 'now' | 'next' | 'todo';
};

export type DuaRow = {
  id: string;
  title: string;
  lastRead: string;
  category: string;
  source: string;
  memorization: 'Hafal' | 'Menghafal' | 'Baru';
  favorite: boolean;
};

export type HijriEvent = {
  date: string;
  name: string;
  note: string;
};

export type HabitRow = {
  text: string;
  streak: string;
  checked: boolean;
};

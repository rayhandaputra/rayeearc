export type IrisSegment = {
  label: string;
  percent: number;
  color: string;
};

export type MilestonePoint = {
  label: string;
  value: number;
};

export type BarItem = {
  label: string;
  value: number;
  color: string;
};

export type BiasEntry = {
  domain: string;
  subject: string;
  status: string;
  note: string;
};

export type DomainItem = {
  key: string;
  label: string;
};

export type TaskStatus = 'Todo' | 'Proses' | 'Menunggu' | 'Selesai';

export type TaskPriority = 'Tinggi' | 'Sedang' | 'Rendah';

export type TaskItem = {
  id: string;
  title: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  due: string;
};

export type QuickNote = {
  id: string;
  text: string;
  tag: string;
  pinned: boolean;
};

export type CalendarEvent = {
  id: string;
  date: string;
  time: string;
  title: string;
  kind: 'Meeting' | 'Tagihan' | 'Keluarga';
};

export type ReminderItem = {
  id: string;
  hour: string;
  tool: string;
  title: string;
  kind: 'reminder' | 'notif';
  push: boolean;
};

export type ReminderGroup = {
  day: string;
  items: ReminderItem[];
};

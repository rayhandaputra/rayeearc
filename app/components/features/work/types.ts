export type TimelineBlock = {
  label: string;
  from: number;
  to: number;
  kind: 'focus' | 'meeting' | 'plan' | 'break' | 'worship';
  planned?: boolean;
};

export type TaskRow = {
  id: string;
  title: string;
  sub?: string;
  project: string;
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
  status: 'Todo' | 'Proses' | 'Selesai' | 'Menunggu';
  due: string;
  done?: boolean;
};

export type DeadlineRow = {
  period: string;
  title: string;
  badge: string;
  tone: 'late' | 'today' | 'soon';
};

export type ProjectRow = {
  name: string;
  done: number;
  total: number;
};

export type RecapRow = {
  label: string;
  text: string;
};

export type FocusDay = {
  label: string;
  minutes: number;
};
